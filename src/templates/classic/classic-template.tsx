import type { ReactNode } from "react";
import { TZDate } from "@date-fns/tz";
import { format } from "date-fns";
import { uk } from "date-fns/locale";
import { CalendarPlus, Clock, MapPin } from "lucide-react";
import type { EventType } from "@/generated/prisma/enums";
import type { TemplateConfig } from "../types";
import { Ornament } from "./ornament";

export type TemplateEvent = {
  title: string;
  type: EventType;
  description: string | null;
  startsAt: Date | null;
  endsAt: Date | null;
  timezone: string;
  locationName: string | null;
  locationAddress: string | null;
  locationUrl: string | null;
};

type ClassicTemplateProps = {
  config: TemplateConfig;
  event: TemplateEvent;
  greeting: string;
  calendar?: { googleUrl: string; icsUrl: string } | null;
  /** Дедлайн відповіді (власний для запрошення або загальний для події) */
  rsvpDeadline?: Date | null;
  /** Дедлайн минув — показуємо, що прийом відповідей завершено */
  rsvpClosed?: boolean;
  /** Блок RSVP (форма або її превʼю) */
  rsvp: ReactNode;
};

const fmt = (date: Date, tz: string, pattern: string) => format(new TZDate(date, tz), pattern, { locale: uk });

/**
 * Шаблон «Класика». Mobile-first: розрахований на відкриття у вбудованих браузерах
 * месенджерів (Telegram, Viber, Instagram) — без hover-залежних елементів, з
 * адаптивною типографікою (clamp) та урахуванням safe-area.
 */
export function ClassicTemplate({
  config,
  event,
  greeting,
  calendar,
  rsvpDeadline = null,
  rsvpClosed = false,
  rsvp,
}: ClassicTemplateProps) {
  const { texts, sections } = config;
  const tz = event.timezone;
  const mapsUrl =
    event.locationUrl ??
    (event.locationAddress
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          [event.locationName, event.locationAddress].filter(Boolean).join(", "),
        )}`
      : null);

  return (
    <div className="invite-classic min-h-full bg-[#fefcfa] text-[#2e322a] [padding-bottom:env(safe-area-inset-bottom)]">
      {/* Обкладинка */}
      <header className="relative flex min-h-[85svh] flex-col items-center justify-center overflow-hidden px-6 py-16 text-center">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-4 rounded-[2rem] border border-[#ddaeb4]/50 sm:inset-8"
        />
        <p className="text-[0.7rem] font-medium tracking-[0.3em] text-[#8a6f4e] uppercase sm:text-xs">
          {texts.eyebrow[event.type]}
        </p>
        <Ornament className="my-6 w-40 text-[#b59a76] sm:w-52" />
        <h1 className="max-w-3xl font-serif text-[clamp(2.5rem,11vw,5rem)] leading-[1.05] font-semibold text-balance text-[#2e322a]">
          {event.title}
        </h1>
        {event.startsAt ? (
          <p className="mt-8 font-serif text-[clamp(1.35rem,5.5vw,2rem)] tracking-[0.15em] text-[#8a6f4e]">
            {fmt(event.startsAt, tz, "dd · MM · yyyy")}
          </p>
        ) : null}
        <div aria-hidden className="absolute bottom-10 flex flex-col items-center gap-2 text-xs tracking-widest text-[#8a6f4e]/80 uppercase">
          <span className="h-10 w-px animate-pulse bg-[#ddaeb4]" />
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-xl gap-14 px-5 pb-16 sm:gap-16 sm:px-6">
        {/* Привітання */}
        <section className="text-center" aria-labelledby="greeting">
          <h2 id="greeting" className="font-serif text-[clamp(1.85rem,8vw,2.75rem)] leading-tight font-semibold text-balance text-[#2e322a]">
            {greeting}
          </h2>
          <p className="mx-auto mt-5 max-w-prose text-[1.0625rem] leading-relaxed text-pretty text-[#74766c]">
            {texts.intro[event.type]}
          </p>
          {event.description ? (
            <p className="mx-auto mt-4 max-w-prose text-[1.0625rem] leading-relaxed whitespace-pre-line text-pretty text-[#74766c]">
              {event.description}
            </p>
          ) : null}
        </section>

        {/* Деталі */}
        <section aria-labelledby="details" className="grid gap-4">
          <h2 id="details" className="text-center font-serif text-[clamp(1.6rem,6.5vw,2.25rem)] font-semibold text-[#2e322a]">
            {texts.detailsTitle}
          </h2>
          <Ornament className="mx-auto mb-2 w-32 text-[#b59a76]" />

          <DetailCard icon={<Clock className="size-5" />} title="Дата і час">
            {event.startsAt ? (
              <>
                <p className="font-serif text-xl text-[#2e322a] first-letter:uppercase">
                  {fmt(event.startsAt, tz, "EEEE, d MMMM yyyy")}
                </p>
                <p className="mt-0.5 text-[#74766c]">
                  {fmt(event.startsAt, tz, "HH:mm")}
                  {event.endsAt ? ` — ${fmt(event.endsAt, tz, "HH:mm")}` : ""}
                </p>
              </>
            ) : (
              <p className="text-[#74766c]">Дату буде оголошено згодом</p>
            )}
          </DetailCard>

          {event.locationName || event.locationAddress ? (
            <DetailCard icon={<MapPin className="size-5" />} title="Місце">
              {event.locationName ? <p className="font-serif text-xl text-[#2e322a]">{event.locationName}</p> : null}
              {event.locationAddress ? <p className="mt-0.5 text-[#74766c]">{event.locationAddress}</p> : null}
              {sections.map && mapsUrl ? (
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#ddaeb4] px-5 text-sm font-medium text-[#6f5638] transition-colors active:bg-[#b3c395]/15"
                >
                  <MapPin className="size-4" />
                  Відкрити на мапі
                </a>
              ) : null}
            </DetailCard>
          ) : null}

          {sections.calendar && calendar ? (
            <div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2">
              <a
                href={calendar.googleUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#fefcfa]/70 px-4 text-sm font-medium text-[#4a4d44] ring-1 ring-[#778c64]/20 active:bg-[#fefcfa]"
              >
                <CalendarPlus className="size-4" />
                Google Календар
              </a>
              <a
                href={calendar.icsUrl}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#fefcfa]/70 px-4 text-sm font-medium text-[#4a4d44] ring-1 ring-[#778c64]/20 active:bg-[#fefcfa]"
              >
                <CalendarPlus className="size-4" />
                Apple / Outlook
              </a>
            </div>
          ) : null}
        </section>

        {/* RSVP */}
        <section aria-labelledby="rsvp" className="scroll-mt-6" id="rsvp-section">
          <h2 id="rsvp" className="text-center font-serif text-[clamp(1.6rem,6.5vw,2.25rem)] font-semibold text-[#2e322a]">
            {texts.rsvpTitle}
          </h2>
          <p className="mx-auto mt-3 max-w-prose text-center text-pretty text-[#74766c]">
            {rsvpClosed && rsvpDeadline ? (
              <>
                Термін відповіді минув{" "}
                <strong className="font-semibold text-[#2e322a]">{fmt(rsvpDeadline, tz, "d MMMM 'о' HH:mm")}</strong>.
              </>
            ) : (
              <>
                {texts.rsvpDescription}
                {rsvpDeadline ? (
                  <>
                    {" "}
                    Чекаємо на відповідь до{" "}
                    <strong className="font-semibold text-[#2e322a]">{fmt(rsvpDeadline, tz, "d MMMM, HH:mm")}</strong>.
                  </>
                ) : null}
              </>
            )}
          </p>
          <div className="mt-6">{rsvp}</div>
        </section>
      </main>

      <footer className="px-6 pb-10 text-center">
        <Ornament className="mx-auto mb-5 w-32 text-[#b59a76]" />
        <p className="font-serif text-xl text-[#4a4d44] italic">{texts.closing}</p>
        <p className="mt-8 text-xs text-[#a9a79c]">
          Створено у <span className="font-serif text-sm font-semibold text-[#8a8b80]">Venio</span>
        </p>
      </footer>
    </div>
  );
}

function DetailCard({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="rounded-3xl bg-[#fefcfa]/70 p-5 text-center ring-1 ring-[#778c64]/20 sm:p-6">
      <div className="mx-auto mb-3 flex size-10 items-center justify-center rounded-full bg-[#b3c395]/15 text-[#8a6f4e]">
        {icon}
      </div>
      <p className="mb-1 text-[0.7rem] font-medium tracking-[0.2em] text-[#8a6f4e] uppercase">{title}</p>
      {children}
    </div>
  );
}
