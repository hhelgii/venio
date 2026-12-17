import type { Metadata } from "next";
import Link from "next/link";
import { Settings } from "lucide-react";
import { GuestsProvider } from "@/components/guests/guests-context";
import { GuestsList } from "@/components/guests/guests-list";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { prisma } from "@/lib/db";
import { getEventForPage } from "@/lib/event-access";
import { EVENT_TYPE_LABELS } from "@/lib/events";
import type { GuestRow } from "@/lib/guests";

export const metadata: Metadata = { title: "Гості події" };

/** Сторінка події: список гостей. Подія визначається лише URL; без доступу — 404. */
export default async function EventPage({ params }: PageProps<"/dashboard/events/[eventId]">) {
  const { eventId } = await params;
  const { event } = await getEventForPage(eventId);

  const guests = await prisma.guest.findMany({
    where: { eventId: event.id },
    // Гості однієї групи йдуть поруч; без групи — в кінці
    orderBy: [{ invitationGroupId: { sort: "asc", nulls: "last" } }, { createdAt: "asc" }],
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
      invitationGroup: {
        select: {
          id: true,
          slug: true,
          salutationPrefix: true,
          customSalutation: true,
          expiresAt: true,
          viewedAt: true,
          respondedAt: true,
        },
      },
    },
  });

  const rows: GuestRow[] = guests.map(({ invitationGroup: group, ...guest }) => ({
    ...guest,
    group: group
      ? {
          ...group,
          expiresAt: group.expiresAt?.toISOString() ?? null,
          viewedAt: group.viewedAt?.toISOString() ?? null,
          respondedAt: group.respondedAt?.toISOString() ?? null,
        }
      : null,
  }));

  return (
    <>
      <PageHeader
        eyebrow={EVENT_TYPE_LABELS[event.type]}
        title="Гості"
        description="Позначте гостей, щоб створити для них персональне запрошення; олівець відкриває редагування."
        actions={
          <Button asChild variant="outline" className="h-11 px-4 sm:h-10">
            <Link href={`/dashboard/events/${event.id}/settings`}>
              <Settings strokeWidth={1.5} />
              Налаштування події
            </Link>
          </Button>
        }
      />
      <GuestsProvider
        eventId={event.id}
        eventSettings={{
          timezone: event.timezone,
          rsvpDeadline: event.rsvpDeadline?.toISOString() ?? null,
        }}
        guests={rows}
      >
        <GuestsList />
      </GuestsProvider>
    </>
  );
}
