"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { after } from "next/server";
import { rsvpNotificationEmail } from "@/emails/rsvp-notification";
import { prisma } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { formatGreeting } from "@/lib/greeting";
import { rateLimit } from "@/lib/rate-limit";
import { getSession } from "@/lib/session";
import { absoluteUrl } from "@/lib/site";
import { rsvpSchema, type RsvpInput } from "@/lib/validations/rsvp";
import type { ActionResult } from "./types";

const SLUG_RE = /^[2-9a-km-z]{10}$/;

async function clientIp() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

/**
 * Фіксує перегляд запрошення. Викликається з браузера після гідрації —
 * боти попереднього перегляду посилань (Telegram, Viber, Facebook) не виконують JS,
 * тож не «відкривають» запрошення замість гостя. Перегляди організаторів не рахуються.
 */
export async function recordInvitationView(slug: string): Promise<void> {
  if (!SLUG_RE.test(slug)) return;
  if (!rateLimit(`view:${slug}:${await clientIp()}`, 20, 60 * 60 * 1000)) return;

  const group = await prisma.invitationGroup.findUnique({ where: { slug }, select: { id: true, eventId: true } });
  if (!group) return;

  const session = await getSession();
  if (session?.user?.id) {
    const isMember = await prisma.eventMember.findUnique({
      where: { eventId_userId: { eventId: group.eventId, userId: session.user.id } },
      select: { id: true },
    });
    if (isMember) return;
  }

  const now = new Date();
  await prisma.$transaction([
    prisma.invitationGroup.updateMany({ where: { id: group.id, viewedAt: null }, data: { viewedAt: now } }),
    prisma.invitationGroup.update({
      where: { id: group.id },
      data: { lastViewedAt: now, viewCount: { increment: 1 } },
    }),
  ]);
  revalidatePath("/dashboard/guests");
}

export async function submitRsvp(slug: string, input: RsvpInput): Promise<ActionResult> {
  if (!SLUG_RE.test(slug)) return { ok: false, error: "Запрошення не знайдено" };

  const parsed = rsvpSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Перевірте відповіді" };
  }
  // Honeypot заповнено — вдаємо успіх, нічого не зберігаючи
  if (parsed.data.website) return { ok: true };

  if (!rateLimit(`rsvp:${slug}:${await clientIp()}`, 10, 10 * 60 * 1000)) {
    return { ok: false, error: "Забагато спроб. Спробуйте за кілька хвилин." };
  }

  const group = await prisma.invitationGroup.findUnique({
    where: { slug },
    select: {
      id: true,
      respondedAt: true,
      eventId: true,
      event: {
        select: {
          title: true,
          templateKey: true,
          members: { select: { user: { select: { email: true } } } },
        },
      },
      guests: { select: { id: true, firstName: true, lastName: true, vocativeName: true, gender: true } },
    },
  });
  if (!group) return { ok: false, error: "Запрошення не знайдено" };

  // Відповідь має містити рівно гостей цієї групи — не більше й не менше
  const groupIds = new Set(group.guests.map((g) => g.id));
  const answers = new Map(parsed.data.guests.map((g) => [g.id, g.attendance]));
  if (answers.size !== groupIds.size || [...answers.keys()].some((id) => !groupIds.has(id))) {
    return { ok: false, error: "Список гостей змінився. Оновіть сторінку." };
  }

  const anyAttending = [...answers.values()].includes("CONFIRMED");
  const needsHotel = anyAttending ? parsed.data.needsHotel : null;
  const needsTransport = anyAttending ? parsed.data.needsTransport : null;
  const comment = parsed.data.comment;
  const now = new Date();
  const isUpdate = Boolean(group.respondedAt);

  await prisma.$transaction([
    ...group.guests.map((guest) => {
      const attending = answers.get(guest.id) === "CONFIRMED";
      return prisma.guest.update({
        where: { id: guest.id },
        data: {
          attendance: answers.get(guest.id),
          needsHotel: attending ? needsHotel : null,
          needsTransport: attending ? needsTransport : null,
          comment,
          respondedAt: now,
        },
      });
    }),
    prisma.invitationGroup.update({
      where: { id: group.id },
      data: { respondedAt: now },
    }),
    // Якщо гість відповів, не потрапивши в лічильник переглядів (наприклад, JS-перегляд
    // ще не встиг спрацювати), фіксуємо перегляд — але не перезаписуємо наявну дату.
    prisma.invitationGroup.updateMany({ where: { id: group.id, viewedAt: null }, data: { viewedAt: now } }),
    prisma.rsvpResponse.create({
      data: {
        eventId: group.eventId,
        invitationGroupId: group.id,
        source: "GUEST",
        payload: { guests: parsed.data.guests, needsHotel, needsTransport, comment },
      },
    }),
  ]);
  revalidatePath("/dashboard/guests");
  revalidatePath("/dashboard");
  revalidatePath(`/invite/${slug}`);

  // Сповіщення організаторам — після відповіді гостю, щоб не затримувати UI
  const recipients = group.event.members.map((m) => m.user.email).filter(Boolean);
  after(async () => {
    try {
      await sendEmail({
        to: recipients,
        ...rsvpNotificationEmail({
          eventTitle: group.event.title,
          greeting: formatGreeting(group.guests),
          guests: group.guests.map((g) => ({
            name: [g.firstName, g.lastName].filter(Boolean).join(" "),
            attending: answers.get(g.id) === "CONFIRMED",
          })),
          needsHotel,
          needsTransport,
          comment,
          isUpdate,
          dashboardUrl: absoluteUrl("/dashboard/guests"),
        }),
      });
    } catch (error) {
      console.error("[rsvp] notification email failed", error);
    }
  });

  return { ok: true };
}
