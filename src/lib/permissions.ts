import "server-only";
import type { MemberRole } from "@/generated/prisma/enums";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";

/** Ролі з повними правами керування подією. */
export const MANAGER_ROLES: MemberRole[] = ["OWNER", "CO_HOST"];

export class PermissionError extends Error {
  constructor(message = "Недостатньо прав для цієї дії") {
    super(message);
    this.name = "PermissionError";
  }
}

/**
 * Перевіряє, що поточний користувач є учасником події з однією з дозволених ролей.
 * Викликати на початку КОЖНОЇ серверної дії / запиту, що працює з даними події.
 */
export async function requireEventMember(eventId: string, roles: MemberRole[] = MANAGER_ROLES) {
  const user = await requireUser();
  const membership = await prisma.eventMember.findUnique({
    where: { eventId_userId: { eventId, userId: user.id } },
  });
  if (!membership || !roles.includes(membership.role)) {
    throw new PermissionError();
  }
  return { user, membership };
}
