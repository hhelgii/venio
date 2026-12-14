import "server-only";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";

export const ACTIVE_EVENT_COOKIE = "venio_event";

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 24 * 365,
};

export async function setActiveEventCookie(eventId: string) {
  (await cookies()).set(ACTIVE_EVENT_COOKIE, eventId, COOKIE_OPTIONS);
}

/** Усі події, де користувач є учасником (новіші — першими). */
export async function getUserEvents(userId: string) {
  return prisma.event.findMany({
    where: { members: { some: { userId } } },
    orderBy: { createdAt: "desc" },
    select: { id: true, title: true, type: true, startsAt: true, timezone: true },
  });
}

/**
 * Активна подія користувача: з cookie (якщо користувач досі є її учасником),
 * інакше — найновіша з його подій. Повертає null, якщо подій немає.
 */
export async function getActiveEvent() {
  const user = await requireUser();
  const cookieId = (await cookies()).get(ACTIVE_EVENT_COOKIE)?.value;

  const membership =
    (cookieId
      ? await prisma.eventMember.findUnique({
          where: { eventId_userId: { eventId: cookieId, userId: user.id } },
          include: { event: true },
        })
      : null) ??
    (await prisma.eventMember.findFirst({
      where: { userId: user.id },
      orderBy: { event: { createdAt: "desc" } },
      include: { event: true },
    }));

  if (!membership) return null;
  return { user, event: membership.event, role: membership.role };
}
