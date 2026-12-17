import type { Metadata } from "next";
import { EventsList, type EventCardData } from "@/components/events/events-list";
import { NoEvent } from "@/components/events/no-event";
import { PageHeader } from "@/components/layout/page-header";
import { formatEventDate } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { getUserEvents } from "@/lib/event-access";
import { EVENT_TYPE_LABELS } from "@/lib/events";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Події" };

export default async function EventsPage() {
  const user = await requireUser();
  const events = await getUserEvents(user.id);

  if (events.length === 0) {
    return (
      <>
        <PageHeader title="Вітаємо у Venio!" description="Почнімо з вашої першої події." />
        <NoEvent text="Додайте назву, дату та місце — далі зможете запросити співорганізатора й гостей." />
      </>
    );
  }

  const attendance = await prisma.guest.groupBy({
    by: ["eventId", "attendance"],
    where: { eventId: { in: events.map((e) => e.id) } },
    _count: true,
  });
  const countFor = (eventId: string, status?: string) =>
    attendance
      .filter((a) => a.eventId === eventId && (!status || a.attendance === status))
      .reduce((sum, a) => sum + a._count, 0);

  const cards: EventCardData[] = events.map((event) => ({
    id: event.id,
    title: event.title,
    typeLabel: EVENT_TYPE_LABELS[event.type],
    date: event.startsAt ? formatEventDate(event.startsAt, event.timezone) : null,
    location: [event.locationName, event.locationAddress].filter(Boolean).join(", ") || null,
    guests: countFor(event.id),
    confirmed: countFor(event.id, "CONFIRMED"),
  }));

  return (
    <>
      <PageHeader
        eyebrow="Ваші події"
        title="Події"
        description="Відкрийте подію, щоб працювати з її гостями та налаштуваннями."
      />
      <EventsList events={cards} />
    </>
  );
}
