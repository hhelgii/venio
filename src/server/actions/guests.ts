"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { localInputToDate } from "@/lib/dates";
import type { EditableGuestField } from "@/lib/guests";
import { PermissionError, requireEventMember } from "@/lib/permissions";
import { generateInvitationSlug } from "@/lib/slug";
import {
  guestFieldSchemas,
  invitationSettingsSchema,
  newGuestSchema,
  type InvitationSettingsInput,
} from "@/lib/validations/guest";
import type { ActionResult } from "./types";

const MAX_GUESTS_PER_EVENT = 2000;
const MAX_BULK_LINES = 300;
const forbidden: ActionResult<never> = { ok: false, error: "Недостатньо прав для цієї дії" };

async function canManage(eventId: string) {
  try {
    await requireEventMember(eventId);
    return true;
  } catch (error) {
    if (error instanceof PermissionError) return false;
    throw error;
  }
}

function revalidateGuests() {
  revalidatePath("/dashboard/guests");
  revalidatePath("/dashboard");
}

async function assertCapacity(eventId: string, adding: number) {
  const count = await prisma.guest.count({ where: { eventId } });
  return count + adding <= MAX_GUESTS_PER_EVENT;
}

// ───────────── Гості ─────────────

export async function addGuest(
  eventId: string,
  input: { firstName: string; lastName?: string; vocativeName?: string; gender: string; formality: string },
): Promise<ActionResult> {
  if (!(await canManage(eventId))) return forbidden;

  const parsed = newGuestSchema.safeParse({ lastName: "", vocativeName: "", ...input });
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Некоректні дані" };
  if (!(await assertCapacity(eventId, 1))) {
    return { ok: false, error: `Максимум ${MAX_GUESTS_PER_EVENT} гостей на подію` };
  }

  // Кличний відмінок зберігається рівно так, як його ввели (або порожнім) — без автозаповнення.
  const { firstName } = parsed.data;
  await prisma.guest.create({ data: { eventId, ...parsed.data } });

  revalidateGuests();
  return { ok: true, message: `${firstName} додано до списку` };
}

/** Масове додавання: один гість на рядок у форматі "Ім'я Прізвище". Кличний відмінок не заповнюється. */
export async function addGuestsBulk(eventId: string, text: string): Promise<ActionResult> {
  if (!(await canManage(eventId))) return forbidden;

  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim().replace(/\s+/g, " "))
    .filter(Boolean);

  if (lines.length === 0) return { ok: false, error: "Додайте хоча б одне ім'я" };
  if (lines.length > MAX_BULK_LINES) return { ok: false, error: `Максимум ${MAX_BULK_LINES} рядків за раз` };
  if (!(await assertCapacity(eventId, lines.length))) {
    return { ok: false, error: `Максимум ${MAX_GUESTS_PER_EVENT} гостей на подію` };
  }

  const data = lines.map((line) => {
    const [first, ...rest] = line.split(" ");
    const firstName = first.slice(0, 80);
    return {
      eventId,
      firstName,
      lastName: rest.join(" ").slice(0, 80) || null,
    };
  });

  await prisma.guest.createMany({ data });
  revalidateGuests();
  return { ok: true, message: `Додано гостей: ${data.length}` };
}

export async function updateGuestField(
  guestId: string,
  field: EditableGuestField,
  value: unknown,
): Promise<ActionResult> {
  if (!Object.hasOwn(guestFieldSchemas, field)) return { ok: false, error: "Невідоме поле" };

  const guest = await prisma.guest.findUnique({ where: { id: guestId }, select: { eventId: true } });
  if (!guest) return { ok: false, error: "Гостя не знайдено" };
  if (!(await canManage(guest.eventId))) return forbidden;

  const parsed = guestFieldSchemas[field].safeParse(value);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Некоректне значення" };

  await prisma.guest.update({ where: { id: guestId }, data: { [field]: parsed.data } });
  revalidateGuests();
  return { ok: true };
}

export async function deleteGuests(eventId: string, guestIds: string[]): Promise<ActionResult> {
  if (!(await canManage(eventId))) return forbidden;
  if (guestIds.length === 0) return { ok: false, error: "Не обрано жодного гостя" };

  await prisma.$transaction(async (tx) => {
    const affectedGroups = await tx.guest.findMany({
      where: { id: { in: guestIds }, eventId, invitationGroupId: { not: null } },
      select: { invitationGroupId: true },
      distinct: ["invitationGroupId"],
    });
    await tx.guest.deleteMany({ where: { id: { in: guestIds }, eventId } });
    await deleteEmptyGroups(tx, affectedGroups.map((g) => g.invitationGroupId!));
  });

  revalidateGuests();
  return { ok: true, message: guestIds.length === 1 ? "Гостя видалено" : `Видалено гостей: ${guestIds.length}` };
}

// ───────────── Запрошення (групи) ─────────────

async function deleteEmptyGroups(tx: Prisma.TransactionClient, groupIds: string[]) {
  if (groupIds.length === 0) return;
  await tx.invitationGroup.deleteMany({ where: { id: { in: groupIds }, guests: { none: {} } } });
}

/** Налаштування запрошення → дані для БД (дата — у часовому поясі події). */
async function parseInvitationSettings(eventId: string, input: InvitationSettingsInput) {
  const parsed = invitationSettingsSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Некоректні дані" } as const;

  let expiresAt: Date | null = null;
  if (parsed.data.expiresAt) {
    const event = await prisma.event.findUniqueOrThrow({ where: { id: eventId }, select: { timezone: true } });
    expiresAt = localInputToDate(parsed.data.expiresAt, event.timezone);
    if (!expiresAt) return { ok: false, error: "Некоректна дата" } as const;
  }
  return { ok: true, data: { customSalutation: parsed.data.customSalutation, expiresAt } } as const;
}

export type CreateInvitationResult = ActionResult<{ slug: string }> & { conflict?: boolean };

export async function createInvitation(
  eventId: string,
  guestIds: string[],
  options: Partial<InvitationSettingsInput> & { moveExisting?: boolean } = {},
): Promise<CreateInvitationResult> {
  if (!(await canManage(eventId))) return forbidden;

  const uniqueIds = [...new Set(guestIds)];
  if (uniqueIds.length === 0) return { ok: false, error: "Оберіть хоча б одного гостя" };
  if (uniqueIds.length > 30) return { ok: false, error: "В одному запрошенні може бути до 30 гостей" };

  const settings = await parseInvitationSettings(eventId, {
    customSalutation: options.customSalutation ?? "",
    expiresAt: options.expiresAt ?? "",
  });
  if (!settings.ok) return { ok: false, error: settings.error };

  const guests = await prisma.guest.findMany({
    where: { id: { in: uniqueIds }, eventId },
    select: { id: true, invitationGroupId: true },
  });
  if (guests.length !== uniqueIds.length) return { ok: false, error: "Деяких гостей не знайдено" };

  const previousGroupIds = [
    ...new Set(guests.map((g) => g.invitationGroupId).filter((id): id is string => Boolean(id))),
  ];
  if (previousGroupIds.length > 0 && !options.moveExisting) {
    return {
      ok: false,
      conflict: true,
      error: "Деякі гості вже мають запрошення. Підтвердіть перенесення в нове.",
    };
  }

  for (let attempt = 0; attempt < 3; attempt++) {
    const slug = generateInvitationSlug();
    try {
      await prisma.$transaction(async (tx) => {
        const group = await tx.invitationGroup.create({
          data: { eventId, slug, ...settings.data },
          select: { id: true },
        });
        await tx.guest.updateMany({
          where: { id: { in: uniqueIds }, eventId },
          data: { invitationGroupId: group.id },
        });
        await deleteEmptyGroups(tx, previousGroupIds);
      });
      revalidateGuests();
      return { ok: true, message: "Запрошення створено", data: { slug } };
    } catch (error) {
      // Колізія slug (P2002) — пробуємо інший
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") continue;
      throw error;
    }
  }
  return { ok: false, error: "Не вдалося створити запрошення. Спробуйте ще раз." };
}

/** Змінити власне звертання та/або термін відповіді наявного запрошення. */
export async function updateInvitationSettings(
  groupId: string,
  input: InvitationSettingsInput,
): Promise<ActionResult> {
  const group = await prisma.invitationGroup.findUnique({ where: { id: groupId }, select: { eventId: true } });
  if (!group) return { ok: false, error: "Запрошення не знайдено" };
  if (!(await canManage(group.eventId))) return forbidden;

  const settings = await parseInvitationSettings(group.eventId, input);
  if (!settings.ok) return { ok: false, error: settings.error };

  await prisma.invitationGroup.update({ where: { id: groupId }, data: settings.data });
  revalidateGuests();
  return { ok: true, message: "Запрошення оновлено" };
}

/** Розформувати запрошення: гості повертаються до статусу «Не створено». */
export async function dissolveInvitation(groupId: string): Promise<ActionResult> {
  const group = await prisma.invitationGroup.findUnique({ where: { id: groupId }, select: { eventId: true } });
  if (!group) return { ok: false, error: "Запрошення не знайдено" };
  if (!(await canManage(group.eventId))) return forbidden;

  await prisma.invitationGroup.delete({ where: { id: groupId } });
  revalidateGuests();
  return { ok: true, message: "Запрошення розформовано" };
}
