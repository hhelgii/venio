import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, Clock, MapPin, Settings, Users } from "lucide-react";
import { NoEvent } from "@/components/events/no-event";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getActiveEvent } from "@/lib/active-event";
import { formatEventDate } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { EVENT_TYPE_LABELS } from "@/lib/events";

export const metadata: Metadata = { title: "Огляд" };

export default async function DashboardPage() {
  const active = await getActiveEvent();
  if (!active) {
    return (
      <>
        <PageHeader title="Вітаємо у Venio!" description="Почнімо з вашої першої події." />
        <NoEvent text="Додайте назву, дату та місце — далі зможете запросити співорганізатора й гостей." />
      </>
    );
  }

  const { event } = active;
  const [attendance, membersCount] = await Promise.all([
    prisma.guest.groupBy({ by: ["attendance"], where: { eventId: event.id }, _count: true }),
    prisma.eventMember.count({ where: { eventId: event.id } }),
  ]);
  const count = (status: string) => attendance.find((a) => a.attendance === status)?._count ?? 0;
  const total = attendance.reduce((sum, a) => sum + a._count, 0);

  const stats = [
    { label: "Усього гостей", value: total },
    { label: "Підтвердили", value: count("CONFIRMED") },
    { label: "Відмовились", value: count("DECLINED") },
    { label: "Очікуємо", value: count("PENDING") },
  ];

  return (
    <>
      <PageHeader
        title={event.title}
        actions={
          <Button asChild variant="outline" className="h-11 sm:h-9">
            <Link href="/dashboard/settings">
              <Settings />
              Налаштування
            </Link>
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle>Деталі події</CardTitle>
              <Badge variant="secondary">{EVENT_TYPE_LABELS[event.type]}</Badge>
            </div>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm">
            <Detail icon={CalendarDays}>
              {event.startsAt ? formatEventDate(event.startsAt, event.timezone) : "Дату ще не вказано"}
            </Detail>
            {event.rsvpDeadline ? (
              <Detail icon={Clock}>
                Відповісти до {formatEventDate(event.rsvpDeadline, event.timezone, false)}
              </Detail>
            ) : null}
            <Detail icon={MapPin}>
              {event.locationName || event.locationAddress ? (
                <>
                  {event.locationName}
                  {event.locationName && event.locationAddress ? ", " : null}
                  {event.locationAddress}
                </>
              ) : (
                "Місце ще не вказано"
              )}
            </Detail>
            <Detail icon={Users}>
              {membersCount === 1 ? (
                <>
                  Ви керуєте подією самостійно ·{" "}
                  <Link href="/dashboard/settings#members" className="text-primary underline-offset-4 hover:underline">
                    запросити партнера
                  </Link>
                </>
              ) : (
                `Організаторів: ${membersCount}`
              )}
            </Detail>
            {event.description ? (
              <p className="mt-2 whitespace-pre-line text-muted-foreground">{event.description}</p>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Відповіді гостей</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3">
            {stats.map((stat) => (
              <div key={stat.label} className="rounded-lg bg-muted/60 p-3">
                <div className="text-2xl font-semibold tabular-nums">{stat.value}</div>
                <div className="text-xs text-muted-foreground">{stat.label}</div>
              </div>
            ))}
            <Button asChild variant="secondary" className="col-span-2 mt-1 h-11 sm:h-9">
              <Link href="/dashboard/guests">Перейти до гостей</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </>
  );
}

function Detail({ icon: Icon, children }: { icon: typeof CalendarDays; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
      <span className="min-w-0 first-letter:uppercase">{children}</span>
    </div>
  );
}
