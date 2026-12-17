import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, ChevronRight, Clock, MapPin, Settings, Users, type LucideIcon } from "lucide-react";
import { NoEvent } from "@/components/events/no-event";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { IconChip, type ChipTone } from "@/components/ui/icon-chip";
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
    { label: "Підтвердили", value: count("CONFIRMED") },
    { label: "Відмовились", value: count("DECLINED") },
    { label: "Очікуємо", value: count("PENDING") },
  ];

  return (
    <>
      <PageHeader
        eyebrow={EVENT_TYPE_LABELS[event.type]}
        title={event.title}
        actions={
          <Button asChild variant="outline" className="h-11 px-4 sm:h-10">
            <Link href="/dashboard/settings">
              <Settings strokeWidth={1.5} />
              Налаштування
            </Link>
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <p className="eyebrow">Про подію</p>
            <CardTitle>Деталі події</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 text-sm">
            <Detail icon={CalendarDays} tone="sage">
              {event.startsAt ? formatEventDate(event.startsAt, event.timezone) : "Дату ще не вказано"}
            </Detail>
            {event.rsvpDeadline ? (
              <Detail icon={Clock} tone="rose">
                Відповісти до {formatEventDate(event.rsvpDeadline, event.timezone, false)}
              </Detail>
            ) : null}
            <Detail icon={MapPin} tone="blush">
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
            <Detail icon={Users} tone="green">
              {membersCount === 1 ? (
                <>
                  Ви керуєте подією самостійно ·{" "}
                  <Link href="/dashboard/settings#members" className="font-medium text-sage-deep underline-offset-4 hover:underline">
                    запросити партнера
                  </Link>
                </>
              ) : (
                `Організаторів: ${membersCount}`
              )}
            </Detail>
            {event.description ? (
              <p className="mt-1 rounded-2xl bg-sage-light/15 p-4 leading-relaxed whitespace-pre-line text-ink-muted">{event.description}</p>
            ) : null}
          </CardContent>
        </Card>

        {/* Ключовий акцентний блок: заповнений шавлієвим */}
        <section className="flex flex-col gap-5 rounded-2xl bg-sage p-5 text-on-accent sm:p-6" aria-labelledby="rsvp-title">
          <div>
            <p className="text-[11px] font-medium tracking-[0.16em] text-on-accent/75 uppercase">Відповіді гостей</p>
            <p id="rsvp-title" className="mt-3 flex items-baseline gap-2">
              <span className="text-5xl leading-none font-semibold tracking-tight lining-nums tabular-nums">{total}</span>
              <span className="text-sm text-on-accent/80">усього гостей</span>
            </p>
          </div>
          <dl className="grid grid-cols-3 gap-2">
            {stats.map((stat) => (
              <div key={stat.label} className="min-w-0 rounded-2xl bg-canvas/12 px-3 py-2.5">
                <dd className="text-xl font-semibold lining-nums tabular-nums">{stat.value}</dd>
                <dt className="truncate text-[11px] text-on-accent/80">{stat.label}</dt>
              </div>
            ))}
          </dl>
          <Link
            href="/dashboard/guests"
            className="group mt-auto flex items-center gap-3 rounded-full bg-canvas py-1.5 pr-4 pl-1.5 text-sm font-medium text-ink transition-colors hover:bg-canvas focus-visible:ring-2 focus-visible:ring-sage-light focus-visible:outline-none"
          >
            <IconChip icon={Users} tone="sage" className="size-8" />
            <span className="flex-1">Перейти до гостей</span>
            <ChevronRight className="size-4 text-ink-muted transition-transform group-hover:translate-x-0.5" strokeWidth={1.5} />
          </Link>
        </section>
      </div>
    </>
  );
}

function Detail({ icon, tone, children }: { icon: LucideIcon; tone: ChipTone; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <IconChip icon={icon} tone={tone} />
      <span className="min-w-0 break-words text-ink first-letter:uppercase">{children}</span>
    </div>
  );
}
