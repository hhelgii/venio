"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { coHostInviteEmail } from "@/emails/co-host-invite";
import { setActiveEventCookie } from "@/lib/active-event";
import { prisma } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { PermissionError, requireEventMember } from "@/lib/permissions";
import { requireUser } from "@/lib/session";
import { absoluteUrl } from "@/lib/site";
import { generateToken, hashToken } from "@/lib/tokens";
import { inviteFormSchema } from "@/lib/validations/event";
import type { ActionResult } from "./types";

const INVITE_TTL_DAYS = 7;

async function guard(eventId: string) {
  try {
    return await requireEventMember(eventId);
  } catch (error) {
    if (error instanceof PermissionError) return null;
    throw error;
  }
}

const forbidden: ActionResult = { ok: false, error: "Недостатньо прав для цієї дії" };

/** Створює токен, зберігає його хеш і надсилає лист. Повертає новий термін дії. */
async function issueInviteEmail(params: {
  inviteId: string;
  email: string;
  eventTitle: string;
  inviterName: string;
}) {
  const token = generateToken();
  const expiresAt = new Date(Date.now() + INVITE_TTL_DAYS * 24 * 60 * 60 * 1000);

  await prisma.eventInvite.update({
    where: { id: params.inviteId },
    data: { tokenHash: hashToken(token), expiresAt, status: "PENDING" },
  });

  await sendEmail({
    to: params.email,
    ...coHostInviteEmail({
      inviterName: params.inviterName,
      eventTitle: params.eventTitle,
      url: absoluteUrl(`/join/${token}`),
      expiresInDays: INVITE_TTL_DAYS,
    }),
  });
}

export async function inviteCoHost(
  eventId: string,
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const access = await guard(eventId);
  if (!access) return forbidden;
  const { user } = access;

  const parsed = inviteFormSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Некоректний email",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }
  const { email } = parsed.data;

  if (email === user.email?.toLowerCase()) {
    return { ok: false, error: "Ви вже керуєте цією подією" };
  }

  const [event, existingMember] = await Promise.all([
    prisma.event.findUniqueOrThrow({ where: { id: eventId }, select: { title: true } }),
    prisma.eventMember.findFirst({ where: { eventId, user: { email } } }),
  ]);
  if (existingMember) {
    return { ok: false, error: "Ця людина вже є співорганізатором події" };
  }

  // Повторне запрошення на ту саму адресу оновлює існуюче замість дубліката
  const existingInvite = await prisma.eventInvite.findFirst({
    where: { eventId, email, status: { in: ["PENDING", "EXPIRED"] } },
  });
  const invite =
    existingInvite ??
    (await prisma.eventInvite.create({
      data: {
        eventId,
        email,
        role: "CO_HOST",
        invitedById: user.id,
        tokenHash: hashToken(generateToken()), // тимчасовий, одразу замінюється
        expiresAt: new Date(),
      },
    }));

  try {
    await issueInviteEmail({
      inviteId: invite.id,
      email,
      eventTitle: event.title,
      inviterName: user.name || user.email || "Організатор",
    });
  } catch (error) {
    console.error("[invite] email failed", error);
    return { ok: false, error: "Не вдалося надіслати лист. Спробуйте пізніше." };
  }

  revalidatePath("/dashboard/settings");
  return { ok: true, message: `Запрошення надіслано на ${email}` };
}

export async function resendInvite(inviteId: string): Promise<ActionResult> {
  const invite = await prisma.eventInvite.findUnique({
    where: { id: inviteId },
    include: { event: { select: { title: true } } },
  });
  if (!invite || invite.status === "ACCEPTED" || invite.status === "REVOKED") {
    return { ok: false, error: "Запрошення не знайдено" };
  }
  const access = await guard(invite.eventId);
  if (!access) return forbidden;

  try {
    await issueInviteEmail({
      inviteId: invite.id,
      email: invite.email,
      eventTitle: invite.event.title,
      inviterName: access.user.name || access.user.email || "Організатор",
    });
  } catch (error) {
    console.error("[invite] email failed", error);
    return { ok: false, error: "Не вдалося надіслати лист. Спробуйте пізніше." };
  }

  revalidatePath("/dashboard/settings");
  return { ok: true, message: `Запрошення повторно надіслано на ${invite.email}` };
}

export async function revokeInvite(inviteId: string): Promise<ActionResult> {
  const invite = await prisma.eventInvite.findUnique({ where: { id: inviteId } });
  if (!invite || invite.status === "ACCEPTED") return { ok: false, error: "Запрошення не знайдено" };
  if (!(await guard(invite.eventId))) return forbidden;

  await prisma.eventInvite.update({ where: { id: inviteId }, data: { status: "REVOKED" } });
  revalidatePath("/dashboard/settings");
  return { ok: true, message: "Запрошення скасовано" };
}

export async function removeMember(memberId: string): Promise<ActionResult> {
  const member = await prisma.eventMember.findUnique({ where: { id: memberId } });
  if (!member) return { ok: false, error: "Учасника не знайдено" };
  const access = await guard(member.eventId);
  if (!access) return forbidden;

  if (member.role === "OWNER") return { ok: false, error: "Власника події не можна видалити" };

  await prisma.eventMember.delete({ where: { id: memberId } });
  revalidatePath("/dashboard", "layout");

  if (member.userId === access.user.id) redirect("/dashboard");
  return { ok: true, message: "Співорганізатора видалено" };
}

/**
 * Прийняття інвайту. Виконується лише POST-дією (не на GET), щоб
 * поштові сканери та prefetch не могли прийняти запрошення автоматично.
 */
export async function acceptInvite(token: string): Promise<ActionResult> {
  const user = await requireUser();
  const invite = await prisma.eventInvite.findUnique({ where: { tokenHash: hashToken(token) } });

  if (!invite || invite.status === "REVOKED") {
    return { ok: false, error: "Запрошення недійсне" };
  }
  if (invite.status === "PENDING" && invite.expiresAt < new Date()) {
    await prisma.eventInvite.update({ where: { id: invite.id }, data: { status: "EXPIRED" } });
    return { ok: false, error: "Термін дії запрошення минув" };
  }
  if (invite.email !== user.email?.toLowerCase()) {
    return { ok: false, error: "Запрошення надіслано на іншу email-адресу" };
  }

  if (invite.status !== "ACCEPTED") {
    if (invite.status !== "PENDING") return { ok: false, error: "Запрошення недійсне" };
    await prisma.$transaction([
      prisma.eventMember.upsert({
        where: { eventId_userId: { eventId: invite.eventId, userId: user.id } },
        create: { eventId: invite.eventId, userId: user.id, role: invite.role },
        update: {},
      }),
      prisma.eventInvite.update({
        where: { id: invite.id },
        data: { status: "ACCEPTED", acceptedAt: new Date() },
      }),
    ]);
  }

  await setActiveEventCookie(invite.eventId);
  revalidatePath("/dashboard", "layout");
  redirect("/dashboard");
}
