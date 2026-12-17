import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { DeleteEventCard } from "@/components/events/delete-event-card";
import { EventForm } from "@/components/events/event-form";
import { PageHeader } from "@/components/layout/page-header";
import { MembersCard } from "@/components/members/members-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { dateToLocalInput } from "@/lib/dates";
import { getEventForPage } from "@/lib/event-access";
import { MANAGER_ROLES } from "@/lib/permissions";
import { updateEvent } from "@/server/actions/events";
import { templateOptions } from "@/templates/registry";

export const metadata: Metadata = { title: "Налаштування події" };

export default async function EventSettingsPage({ params }: PageProps<"/dashboard/events/[eventId]/settings">) {
  const { eventId } = await params;
  const { event, user, role } = await getEventForPage(eventId);
  const tz = event.timezone;

  return (
    <>
      <PageHeader
        eyebrow={event.title}
        title="Налаштування події"
        description="Деталі події, шаблон запрошення та організатори."
        actions={
          <Button asChild variant="outline" className="h-11 px-4 sm:h-10">
            <Link href={`/dashboard/events/${event.id}`}>
              <ArrowLeft strokeWidth={1.5} />
              До гостей
            </Link>
          </Button>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px] xl:items-start">
        <Card>
          <CardHeader>
            <CardTitle>Деталі події</CardTitle>
          </CardHeader>
          <CardContent>
            <EventForm
              action={updateEvent.bind(null, event.id)}
              submitLabel="Зберегти зміни"
              templates={templateOptions()}
              defaultValues={{
                title: event.title,
                type: event.type,
                templateKey: event.templateKey,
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
      {MANAGER_ROLES.includes(role) ? (
        <div className="mt-6">
          <DeleteEventCard eventId={event.id} eventTitle={event.title} />
        </div>
      ) : null}
    </>
  );
}
