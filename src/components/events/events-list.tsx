import Link from "next/link";
import { CalendarDays, ChevronRight, MapPin, Sparkles, Users, type LucideIcon } from "lucide-react";

export type EventCardData = {
  id: string;
  title: string;
  typeLabel: string;
  date: string | null;
  location: string | null;
  guests: number;
  confirmed: number;
};

/** Список подій: уся картка — посилання на сторінку події /dashboard/events/[eventId]. */
export function EventsList({ events }: { events: EventCardData[] }) {
  return (
    <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {events.map((event) => (
        <li key={event.id} className="min-w-0">
          <Link
            href={`/dashboard/events/${event.id}`}
            // overflow-hidden обрізає смужку по внутрішньому краю рамки — ліві кути збігаються без зазору
            className="group relative flex h-full w-full min-w-0 items-stretch overflow-hidden rounded-2xl border border-hairline bg-canvas p-0 shadow-soft outline-none"
          >
            <span
              aria-hidden="true"
              className="w-2 shrink-0 self-stretch bg-sage-light transition-colors duration-200 group-hover:bg-sage group-focus-visible:bg-sage"
            />
            <div className="flex min-w-0 flex-1 flex-col gap-3 p-5">
              <div className="flex min-w-0 items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="eyebrow">{event.typeLabel}</p>
                  <h2 className="mt-1 text-xl leading-tight font-semibold break-words text-ink">{event.title}</h2>
                </div>
                <ChevronRight
                  className="mt-1 size-5 shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5"
                  strokeWidth={1.5}
                  aria-hidden
                />
              </div>
              {/* pr-7: місце для декоративної зірочки в правому нижньому куті */}
              <div className="grid gap-1.5 pr-7 text-sm text-ink-muted">
                <Line icon={CalendarDays}>{event.date ?? "Дату ще не вказано"}</Line>
                <Line icon={MapPin}>{event.location ?? "Місце ще не вказано"}</Line>
                <Line icon={Users}>
                  <span className="lining-nums tabular-nums">
                    Гостей: {event.guests} · підтвердили: {event.confirmed}
                  </span>
                </Line>
              </div>
            </div>
            {/* Та сама іскра, що під монограмою «V» у сайдбарі */}
            <Sparkles
              aria-hidden="true"
              strokeWidth={1.5}
              className="pointer-events-none absolute right-4 bottom-4 size-[18px] text-sage opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100 group-focus-visible:opacity-100"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Line({ icon: Icon, children }: { icon: LucideIcon; children: React.ReactNode }) {
  return (
    <p className="flex min-w-0 items-start gap-2">
      <Icon className="mt-0.5 size-4 shrink-0 text-[#784950]" strokeWidth={1.5} aria-hidden />
      <span className="min-w-0 break-words first-letter:uppercase">{children}</span>
    </p>
  );
}
