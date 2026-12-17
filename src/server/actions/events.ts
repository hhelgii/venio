"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { PermissionError, requireEventMember } from "@/lib/permissions";
import { requireUser } from "@/lib/session";
import { eventFormSchema } from "@/lib/validations/event";
import type { ActionResult } from "./types";

function readEventForm(formData: FormData) {
  const get = (key: string) => String(formData.get(key) ?? "");
  return eventFormSchema.safeParse({
    title: get("title"),
    type: get("type"),
    templateKey: get("templateKey"),
    description: get("description"),
    timezone: get("timezone"),
    startsAt: get("startsAt"),
    endsAt: get("endsAt"),
    rsvpDeadline: get("rsvpDeadline"),
    locationName: get("locationName"),
    locationAddress: get("locationAddress"),
    locationUrl: get("locationUrl"),
  });
}

function validationError(error: z.ZodError): ActionResult {
  return {
    ok: false,
    error: "Перевірте правильність заповнення форми",
    fieldErrors: z.flattenError(error).fieldErrors,
  };
}

export async function createEvent(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = readEventForm(formData);
  if (!parsed.success) return validationError(parsed.error);

  const event = await prisma.event.create({
    data: {
      ...parsed.data,
      createdById: user.id,
      members: { create: { userId: user.id, role: "OWNER" } },
    },
    select: { id: true },
  });

  revalidatePath("/dashboard", "layout");
  redirect(`/dashboard/events/${event.id}`);
}

export async function updateEvent(
  eventId: string,
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  try {
    await requireEventMember(eventId);
  } catch (error) {
    if (error instanceof PermissionError) return { ok: false, error: error.message };
    throw error;
  }

  const parsed = readEventForm(formData);
  if (!parsed.success) return validationError(parsed.error);

  await prisma.event.update({ where: { id: eventId }, data: parsed.data });
  revalidatePath("/dashboard", "layout");
  return { ok: true, message: "Зміни збережено" };
}

/**
 * Незворотне видалення події. Гості, групи запрошень, RSVP-відповіді, організатори
 * та запрошення співорганізаторів видаляються каскадно (onDelete: Cascade у схемі).
 * Підтвердження — точна назва події, введена користувачем.
 */
export async function deleteEvent(eventId: string, confirmTitle: string): Promise<ActionResult> {
  try {
    await requireEventMember(eventId);
  } catch (error) {
    if (error instanceof PermissionError) return { ok: false, error: "Недостатньо прав, щоб видалити цю подію" };
    throw error;
  }

  const event = await prisma.event.findUnique({ where: { id: eventId }, select: { title: true } });
  if (!event) return { ok: false, error: "Подію не знайдено" };
  if (confirmTitle.trim() !== event.title.trim()) {
    return { ok: false, error: "Назва не збігається — подію не видалено" };
  }

  await prisma.event.delete({ where: { id: eventId } });

  revalidatePath("/dashboard", "layout");
  return { ok: true };
}
