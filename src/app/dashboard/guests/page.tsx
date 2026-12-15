import type { Metadata } from "next";
import { NoEvent } from "@/components/events/no-event";
import { GuestsProvider } from "@/components/guests/guests-context";
import { GuestsTable } from "@/components/guests/guests-table";
import { PageHeader } from "@/components/layout/page-header";
import { getActiveEvent } from "@/lib/active-event";
import { prisma } from "@/lib/db";
import type { GuestRow } from "@/lib/guests";

export const metadata: Metadata = { title: "Гості" };

export default async function GuestsPage() {
  const active = await getActiveEvent();
  if (!active) {
    return (
      <>
        <PageHeader title="Гості" />
        <NoEvent />
      </>
    );
  }

  const guests = await prisma.guest.findMany({
    where: { eventId: active.event.id },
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
        title="Гості"
        description="Редагуйте будь-яку клітинку, оберіть гостей і створіть для них персональне запрошення."
      />
      <GuestsProvider
        eventId={active.event.id}
        eventSettings={{
          timezone: active.event.timezone,
          rsvpDeadline: active.event.rsvpDeadline?.toISOString() ?? null,
        }}
        guests={rows}
      >
        <GuestsTable />
      </GuestsProvider>
    </>
  );
}
