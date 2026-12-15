import "server-only";
import { cache } from "react";
import { prisma } from "@/lib/db";
import { audienceFor, invitationGreeting } from "@/lib/greeting";
import { effectiveDeadline } from "@/lib/invitations";
import { configForAudience, resolveTemplate } from "@/templates/registry";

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
      salutationPrefix: true,
      customSalutation: true,
      expiresAt: true,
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
          formality: true,
          attendance: true,
          needsHotel: true,
          needsTransport: true,
          comment: true,
        },
      },
    },
  });
  if (!group || group.guests.length === 0) return null;

  // Тексти шаблону — під адресата: кілька гостей («ви»), один на «Ви» або один на «ти»
  const audience = audienceFor(group.guests);
  const config = configForAudience(resolveTemplate(group.event.templateKey, group.event.templateConfig), audience);
  return {
    ...group,
    config,
    audience,
    greeting: invitationGreeting(group, group.guests),
    /** Після цієї дати гості бачать запрошення лише для перегляду */
    deadline: effectiveDeadline(group.expiresAt, group.event.rsvpDeadline),
  };
});

export type InvitationData = NonNullable<Awaited<ReturnType<typeof getInvitation>>>;
