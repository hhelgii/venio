"use client";

import { useTransition } from "react";
import { Check, ChevronsUpDown, Loader2 } from "lucide-react";
import { toast } from "@/lib/toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { switchEvent } from "@/server/actions/events";

type EventOption = { id: string; title: string };

/**
 * Лише перемикає активну подію. Створення нової — окрема кнопка «+ Нова подія» в шапці.
 */
export function EventSwitcher({ events, activeId }: { events: EventOption[]; activeId?: string }) {
  const [pending, startTransition] = useTransition();
  const active = events.find((e) => e.id === activeId);

  if (events.length === 0) return null;

  function onSelect(id: string) {
    if (id === activeId) return;
    startTransition(async () => {
      const result = await switchEvent(id);
      if (!result.ok) toast.error(result.error);
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Обрати подію"
          className="flex h-10 max-w-[38vw] min-w-0 items-center gap-2 rounded-full border border-hairline bg-sage-light/15 pr-3 pl-4 text-sm font-medium text-ink transition-colors outline-none hover:bg-sage-light/20 focus-visible:ring-2 focus-visible:ring-sage-light/60 data-[state=open]:bg-canvas min-[480px]:max-w-[44vw] sm:max-w-xs"
        >
          <span className="truncate">{active?.title ?? "Оберіть подію"}</span>
          {pending ? (
            <Loader2 className="size-4 shrink-0 animate-spin text-sage-deep" />
          ) : (
            <ChevronsUpDown className="size-4 shrink-0 text-ink-muted" strokeWidth={1.5} />
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-72 max-w-[calc(100vw-1.5rem)]">
        <DropdownMenuLabel className="eyebrow px-2.5">Ваші події</DropdownMenuLabel>
        {events.map((event) => (
          <DropdownMenuItem key={event.id} onSelect={() => onSelect(event.id)} className="min-h-10">
            <span className="flex-1 truncate">{event.title}</span>
            {event.id === activeId ? <Check className="text-sage" /> : null}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
