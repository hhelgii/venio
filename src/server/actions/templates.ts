"use server";

import { revalidatePath } from "next/cache";
import { PermissionError, requireEventMember } from "@/lib/permissions";
import { prisma } from "@/lib/db";
import { isTemplateKey } from "@/templates/registry";
import type { ActionResult } from "./types";

export async function setEventTemplate(eventId: string, templateKey: string): Promise<ActionResult> {
  try {
    await requireEventMember(eventId);
  } catch (error) {
    if (error instanceof PermissionError) return { ok: false, error: error.message };
    throw error;
  }
  if (!isTemplateKey(templateKey)) return { ok: false, error: "Шаблон не знайдено" };

  await prisma.event.update({ where: { id: eventId }, data: { templateKey } });
  revalidatePath("/dashboard/templates");
  return { ok: true, message: "Шаблон застосовано" };
}
