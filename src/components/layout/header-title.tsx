"use client";

import { usePathname } from "next/navigation";

type EventTitle = { id: string; title: string };

const SECTION_TITLES: [prefix: string, title: string][] = [
  ["/dashboard/events/new", "Нова подія"],
  ["/dashboard/templates", "Шаблони"],
  ["/dashboard/events", "Події"],
];

/**
 * Заголовок шапки визначається лише URL: на сторінках події (/dashboard/events/[eventId]/…) —
 * назва саме цієї події; на загальних сторінках — назва розділу, без жодної «активної» події.
 */
export function HeaderTitle({ events }: { events: EventTitle[] }) {
  const pathname = usePathname();
  const match = /^\/dashboard\/events\/([^/]+)/.exec(pathname);
  const eventId = match && match[1] !== "new" ? match[1] : null;

  if (eventId) {
    const title = events.find((e) => e.id === eventId)?.title;
    if (!title) return null;
    return (
      <p className="flex min-w-0 items-baseline gap-2" title={title}>
        <span className="hidden shrink-0 text-[11px] font-medium tracking-[0.16em] text-ink-muted uppercase sm:inline">
          Подія
        </span>
        <span className="min-w-0 truncate text-base font-semibold text-ink">{title}</span>
      </p>
    );
  }

  const section = SECTION_TITLES.find(([prefix]) => pathname.startsWith(prefix))?.[1];
  if (!section) return null;
  return <p className="truncate text-[11px] font-medium tracking-[0.16em] text-ink-muted uppercase">{section}</p>;
}
