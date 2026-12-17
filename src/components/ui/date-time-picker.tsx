"use client";

import { useState } from "react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  parse,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { uk } from "date-fns/locale";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const VALUE_FORMAT = "yyyy-MM-dd'T'HH:mm";
const DAY_KEY = "yyyy-MM-dd";
const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Нд"];

/** Дата, яку варто підсвітити в календарі (дата події, дедлайн відповіді). */
export type CalendarMark = { day: string; label: string };

function parseValue(value: string): Date | null {
  if (!value) return null;
  const date = parse(value, VALUE_FORMAT, new Date());
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Вибір дати й часу: тригер-поле + поповер із календарем на 7 колонок і полем часу.
 * Значення — рядок "yyyy-MM-ddTHH:mm" (як у datetime-local) у часовому поясі події;
 * з `name` воно потрапляє у форму через приховане поле, тож серверна логіка не змінюється.
 */
export function DateTimePicker({
  id,
  name,
  value: controlled,
  defaultValue = "",
  onValueChange,
  marks = [],
  placeholder = "Оберіть дату й час",
  defaultTime = "12:00",
  invalid,
  describedBy,
  className,
}: {
  id?: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  marks?: CalendarMark[];
  placeholder?: string;
  defaultTime?: string;
  invalid?: boolean;
  describedBy?: string;
  className?: string;
}) {
  const [inner, setInner] = useState(defaultValue);
  const value = controlled ?? inner;
  const selected = parseValue(value);
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(() => startOfMonth(selected ?? new Date()));
  const time = selected ? format(selected, "HH:mm") : defaultTime;
  const todayKey = format(new Date(), DAY_KEY);
  const selectedKey = selected ? format(selected, DAY_KEY) : null;
  const markByDay = new Map(marks.map((m) => [m.day, m.label]));

  function commit(next: string) {
    if (controlled === undefined) setInner(next);
    onValueChange?.(next);
  }

  function pickDay(day: Date) {
    commit(`${format(day, DAY_KEY)}T${time}`);
    if (!isSameMonth(day, month)) setMonth(startOfMonth(day));
  }

  function pickTime(next: string) {
    if (!/^\d{2}:\d{2}$/.test(next)) return;
    commit(`${selectedKey ?? todayKey}T${next}`);
  }

  function onOpenChange(next: boolean) {
    if (next) setMonth(startOfMonth(selected ?? new Date()));
    setOpen(next);
  }

  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(month), { weekStartsOn: 1 }),
    end: endOfWeek(endOfMonth(month), { weekStartsOn: 1 }),
  });

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      {name ? <input type="hidden" name={name} value={value} /> : null}
      <PopoverTrigger asChild>
        <button
          id={id}
          type="button"
          data-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className={cn(
            "flex h-11 w-full min-w-0 items-center gap-2.5 rounded-xl border border-hairline bg-elevated px-3 text-left text-base transition-colors outline-none hover:border-sage/60 focus-visible:border-sage focus-visible:ring-2 focus-visible:ring-sage-light/60 data-invalid:border-destructive data-[state=open]:border-sage sm:h-9 sm:text-sm",
            className
          )}
        >
          <CalendarDays className="size-4 shrink-0 text-sage-deep" strokeWidth={1.5} />
          <span className={cn("min-w-0 flex-1 truncate", !selected && "text-ink-muted")}>
            {selected ? format(selected, "d MMMM yyyy, HH:mm", { locale: uk }) : placeholder}
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-[19rem]">
        <div className="flex items-center justify-between gap-2">
          <Button type="button" variant="ghost" size="icon-sm" aria-label="Попередній місяць" onClick={() => setMonth((m) => subMonths(m, 1))}>
            <ChevronLeft strokeWidth={1.5} />
          </Button>
          <p className="text-sm font-semibold text-ink capitalize" aria-live="polite">
            {format(month, "LLLL yyyy", { locale: uk })}
          </p>
          <Button type="button" variant="ghost" size="icon-sm" aria-label="Наступний місяць" onClick={() => setMonth((m) => addMonths(m, 1))}>
            <ChevronRight strokeWidth={1.5} />
          </Button>
        </div>

        <div className="mt-3 grid grid-cols-7 gap-y-1 text-center" role="grid">
          {WEEKDAYS.map((d) => (
            <span key={d} className="pb-1 text-[10px] font-medium tracking-[0.12em] text-ink-muted uppercase">
              {d}
            </span>
          ))}
          {days.map((day) => {
            const key = format(day, DAY_KEY);
            const isSelected = key === selectedKey;
            const isToday = key === todayKey;
            const mark = markByDay.get(key);
            const outside = !isSameMonth(day, month);
            return (
              <button
                key={key}
                type="button"
                onClick={() => pickDay(day)}
                title={mark}
                aria-pressed={isSelected}
                aria-label={`${format(day, "d MMMM yyyy", { locale: uk })}${mark ? ` — ${mark}` : ""}`}
                className={cn(
                  "relative mx-auto flex size-9 items-center justify-center rounded-full text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-sage-light/60",
                  outside ? "text-ink-faint" : "text-ink",
                  !isSelected && "hover:bg-surface",
                  mark && !isSelected && "bg-rose/45",
                  isToday && !isSelected && "font-semibold text-sage-deep ring-1 ring-sage/50",
                  isSelected && "bg-sage font-medium text-canvas"
                )}
              >
                {format(day, "d")}
              </button>
            );
          })}
        </div>

        {marks.length ? (
          <ul className="mt-3 grid gap-1 text-xs text-ink-muted">
            {marks.map((m) => (
              <li key={m.label} className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-rose" aria-hidden />
                {m.label}: {format(parse(m.day, DAY_KEY, new Date()), "d MMMM yyyy", { locale: uk })}
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-4 flex items-end gap-2 border-t border-hairline pt-4">
          <label className="grid flex-1 gap-1">
            <span className="text-[10px] font-medium tracking-[0.12em] text-ink-muted uppercase">Час</span>
            <input
              type="time"
              value={time}
              onChange={(e) => pickTime(e.target.value)}
              className="h-9 w-full rounded-xl border border-hairline bg-elevated px-3 text-sm text-ink outline-none focus-visible:border-sage focus-visible:ring-2 focus-visible:ring-sage-light/60"
            />
          </label>
          {value ? (
            <Button type="button" variant="ghost" className="h-9 rounded-xl" onClick={() => commit("")}>
              Очистити
            </Button>
          ) : null}
          <Button type="button" className="h-9 rounded-xl" onClick={() => setOpen(false)}>
            Готово
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
