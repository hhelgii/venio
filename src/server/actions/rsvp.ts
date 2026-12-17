"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { rsvpNotificationEmail } from "@/emails/rsvp-notification";
import { prisma } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { invitationGreeting } from "@/lib/greeting";
import { effectiveDeadline, isRsvpClosed } from "@/lib/invitations";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";
import { getSession } from "@/lib/session";
import { absoluteUrl } from "@/lib/site";
import { rsvpSchema, type RsvpInput } from "@/lib/validations/rsvp";
import { resolveTemplate } from "@/templates/registry";
import type { ActionResult } from "./types";

const SLUG_RE = /^[2-9a-km-z]{10}$/;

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
  revalidatePath("/dashboard", "layout");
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
      expiresAt: true,
      salutationPrefix: true,
      customSalutation: true,
      eventId: true,
      event: {
        select: {
          title: true,
          rsvpDeadline: true,
          templateKey: true,
          templateConfig: true,
          members: { select: { user: { select: { email: true } } } },
        },
      },
      guests: {
        orderBy: { createdAt: "asc" },
        select: { id: true, firstName: true, lastName: true, vocativeName: true, gender: true, formality: true },
      },
    },
  });
  if (!group) return { ok: false, error: "Запрошення не знайдено" };

  // Після дедлайну гості не можуть ні надіслати, ні змінити відповідь (організатори — можуть у таблиці)
  if (isRsvpClosed(effectiveDeadline(group.expiresAt, group.event.rsvpDeadline))) {
    return { ok: false, error: "Термін відповіді на це запрошення минув." };
  }

  // Відповідь має містити рівно гостей цієї групи — не більше й не менше
  const groupIds = new Set(group.guests.map((g) => g.id));
  const answers = new Map(parsed.data.guests.map((g) => [g.id, g]));
  if (answers.size !== groupIds.size || [...answers.keys()].some((id) => !groupIds.has(id))) {
    return { ok: false, error: "Список гостей змінився. Оновіть сторінку." };
  }

  // Вимкнені в шаблоні питання не зберігаємо; готель/трансфер — лише для тих, хто прийде
  const { questions } = resolveTemplate(group.event.templateKey, group.event.templateConfig);
  const normalized = group.guests.map((guest) => {
    const answer = answers.get(guest.id)!;
    const attending = answer.attendance === "CONFIRMED";
    return {
      id: guest.id,
      attendance: answer.attendance,
      needsHotel: attending && questions.hotel.enabled ? answer.needsHotel : null,
      needsTransport: attending && questions.transport.enabled ? answer.needsTransport : null,
      // «Не зможу»: коментар не збирається — очищуємо (організатор може внести його вручну)
      comment: questions.comment.enabled ? (attending ? answer.comment : null) : undefined,
    };
  });

  const now = new Date();
  const isUpdate = Boolean(group.respondedAt);

  await prisma.$transaction([
    ...normalized.map(({ id, ...data }) =>
      prisma.guest.update({ where: { id }, data: { ...data, respondedAt: now } }),
    ),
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
        payload: { guests: normalized.map((g) => ({ ...g, comment: g.comment ?? null })) },
      },
    }),
  ]);
  revalidatePath("/dashboard", "layout");
  revalidatePath(`/invite/${slug}`);

  // Сповіщення організаторам — після відповіді гостю, щоб не затримувати UI
  const recipients = group.event.members.map((m) => m.user.email).filter(Boolean);
  const byId = new Map(normalized.map((g) => [g.id, g]));
  after(async () => {
    try {
      await sendEmail({
        to: recipients,
        ...rsvpNotificationEmail({
          eventTitle: group.event.title,
          greeting: invitationGreeting(group, group.guests),
          guests: group.guests.map((g) => {
            const answer = byId.get(g.id)!;
            return {
              name: [g.firstName, g.lastName].filter(Boolean).join(" "),
              attending: answer.attendance === "CONFIRMED",
              needsHotel: answer.needsHotel,
              needsTransport: answer.needsTransport,
              comment: answer.comment ?? null,
            };
          }),
          isUpdate,
          dashboardUrl: absoluteUrl(`/dashboard/events/${group.eventId}`),
        }),
      });
    } catch (error) {
      console.error("[rsvp] notification email failed", error);
    }
  });

  return { ok: true };
}
