"use client";

import { useTransition } from "react";
import Link from "next/link";
import { Check, ChevronsUpDown, Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { switchEvent } from "@/server/actions/events";

type EventOption = { id: string; title: string };

export function EventSwitcher({ events, activeId }: { events: EventOption[]; activeId?: string }) {
  const [pending, startTransition] = useTransition();
  const active = events.find((e) => e.id === activeId);

  if (events.length === 0) {
    return (
      <Button asChild size="sm" variant="outline" className="h-9">
        <Link href="/dashboard/events/new">
          <Plus />
          Нова подія
        </Link>
      </Button>
    );
  }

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
        <Button variant="outline" className="h-9 max-w-[52vw] justify-between gap-2 sm:max-w-xs" aria-label="Обрати подію">
          <span className="truncate">{active?.title ?? "Оберіть подію"}</span>
          {pending ? <Loader2 className="animate-spin" /> : <ChevronsUpDown className="opacity-60" />}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-72 max-w-[calc(100vw-1.5rem)]">
        <DropdownMenuLabel className="text-xs text-muted-foreground">Ваші події</DropdownMenuLabel>
        {events.map((event) => (
          <DropdownMenuItem key={event.id} onSelect={() => onSelect(event.id)} className="min-h-10">
            <span className="flex-1 truncate">{event.title}</span>
            {event.id === activeId ? <Check className="text-primary" /> : null}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild className="min-h-10">
          <Link href="/dashboard/events/new">
            <Plus />
            Створити подію
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
