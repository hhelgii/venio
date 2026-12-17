import "server-only";
import { cache } from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";

/**
 * Подія зі сторінки `/dashboard/events/[eventId]`: лише якщо поточний користувач є її учасником.
 * Немає події або доступу → 404 (не розкриваємо, чи існує чужа подія).
 * `cache` — один запит на рендер, навіть якщо подію читають кілька компонентів.
 */
export const getEventForPage = cache(async (eventId: string) => {
  const user = await requireUser();
  const membership = await prisma.eventMember.findUnique({
    where: { eventId_userId: { eventId, userId: user.id } },
    include: { event: true },
  });
  if (!membership) notFound();
  return { user, event: membership.event, role: membership.role };
});

/** Усі події, де користувач є учасником (новіші — першими). */
export async function getUserEvents(userId: string) {
  return prisma.event.findMany({
    where: { members: { some: { userId } } },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      type: true,
      startsAt: true,
      timezone: true,
      locationName: true,
      locationAddress: true,
    },
  });
}
