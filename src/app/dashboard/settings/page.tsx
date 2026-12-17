import type { Metadata } from "next";
import { EventForm } from "@/components/events/event-form";
import { NoEvent } from "@/components/events/no-event";
import { PageHeader } from "@/components/layout/page-header";
import { MembersCard } from "@/components/members/members-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getActiveEvent } from "@/lib/active-event";
import { dateToLocalInput } from "@/lib/dates";
import { updateEvent } from "@/server/actions/events";

export const metadata: Metadata = { title: "Налаштування" };

export default async function SettingsPage() {
  const active = await getActiveEvent();
  if (!active) {
    return (
      <>
        <PageHeader title="Налаштування" />
        <NoEvent />
      </>
    );
  }

  const { event, user } = active;
  const tz = event.timezone;

  return (
    <>
      <PageHeader eyebrow={event.title} title="Налаштування" description="Деталі події та організатори." />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px] xl:items-start">
        <Card>
          <CardHeader>
            <CardTitle>Деталі події</CardTitle>
          </CardHeader>
          <CardContent>
            <EventForm
              action={updateEvent.bind(null, event.id)}
              submitLabel="Зберегти зміни"
              defaultValues={{
                title: event.title,
                type: event.type,
                description: event.description ?? "",
                timezone: tz,
                startsAt: dateToLocalInput(event.startsAt, tz),
                endsAt: dateToLocalInput(event.endsAt, tz),
                rsvpDeadline: dateToLocalInput(event.rsvpDeadline, tz),
                locationName: event.locationName ?? "",
                locationAddress: event.locationAddress ?? "",
                locationUrl: event.locationUrl ?? "",
              }}
            />
          </CardContent>
        </Card>
        <MembersCard eventId={event.id} currentUserId={user.id} />
      </div>
    </>
  );
}
