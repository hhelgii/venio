import "server-only";
import { cache } from "react";
import { prisma } from "@/lib/db";
import { formatGreeting } from "@/lib/greeting";
import { resolveTemplate } from "@/templates/registry";

/** Slug: 10 символів з алфавіту генератора — відсікаємо сміття до запиту в БД. */
const SLUG_RE = /^[2-9a-km-z]{10}$/;

export const getInvitation = cache(async (slug: string) => {
  if (!SLUG_RE.test(slug)) return null;

  const group = await prisma.invitationGroup.findUnique({
    where: { slug },
    select: {
      id: true,
      slug: true,
      respondedAt: true,
      event: {
        select: {
          id: true,
          title: true,
          type: true,
          description: true,
          startsAt: true,
          endsAt: true,
          timezone: true,
          rsvpDeadline: true,
          locationName: true,
          locationAddress: true,
          locationUrl: true,
          templateKey: true,
          templateConfig: true,
        },
      },
      guests: {
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          vocativeName: true,
          gender: true,
          attendance: true,
          needsHotel: true,
          needsTransport: true,
          comment: true,
        },
      },
    },
  });
  if (!group || group.guests.length === 0) return null;

  const config = resolveTemplate(group.event.templateKey, group.event.templateConfig);
  return { ...group, config, greeting: formatGreeting(group.guests) };
});

export type InvitationData = NonNullable<Awaited<ReturnType<typeof getInvitation>>>;
