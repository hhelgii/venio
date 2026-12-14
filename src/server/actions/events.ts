"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { setActiveEventCookie } from "@/lib/active-event";
import { PermissionError, requireEventMember } from "@/lib/permissions";
import { requireUser } from "@/lib/session";
import { eventFormSchema } from "@/lib/validations/event";
import type { ActionResult } from "./types";

function readEventForm(formData: FormData) {
  const get = (key: string) => String(formData.get(key) ?? "");
  return eventFormSchema.safeParse({
    title: get("title"),
    type: get("type"),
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

  await setActiveEventCookie(event.id);
  revalidatePath("/dashboard", "layout");
  redirect("/dashboard");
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

export async function switchEvent(eventId: string): Promise<ActionResult> {
  try {
    await requireEventMember(eventId, ["OWNER", "CO_HOST", "VIEWER"]);
  } catch (error) {
    if (error instanceof PermissionError) return { ok: false, error: "Подію не знайдено" };
    throw error;
  }
  await setActiveEventCookie(eventId);
  revalidatePath("/dashboard", "layout");
  return { ok: true };
}
