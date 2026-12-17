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
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const VALUE_FORMAT = "yyyy-MM-dd'T'HH:mm";
const DAY_KEY = "yyyy-MM-dd";
const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Нд"];
const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"));

/** Дата, яку варто підсвітити в календарі (дата події, дедлайн відповіді). */
export type CalendarMark = { day: string; label: string };

function parseValue(value: string): Date | null {
  if (!value) return null;
  const date = parse(value, VALUE_FORMAT, new Date());
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Найближчий допустимий час: якщо обраний день = день `min`, час не раніше за час `min`. */
function clampToMin(value: string, min?: string) {
  return min && value < min ? min : value;
}

/**
 * Вибір дати й часу: тригер-поле + поповер із календарем на 7 колонок і 24-годинним часом.
 * Значення — рядок "yyyy-MM-ddTHH:mm" у часовому поясі події; з `name` воно потрапляє
 * у форму через приховане поле. Час завжди у форматі 00:00–23:59, незалежно від локалі браузера.
 * `min` — найраніше допустиме значення (дні до нього вимкнені, ранній час недоступний).
 */
export function DateTimePicker({
  id,
  name,
  value: controlled,
  defaultValue = "",
  onValueChange,
  min,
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
  min?: string;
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
  const [month, setMonth] = useState(() => startOfMonth(selected ?? parseValue(min ?? "") ?? new Date()));
  const time = selected ? format(selected, "HH:mm") : defaultTime;
  const [hour, minute] = time.split(":");
  const todayKey = format(new Date(), DAY_KEY);
  const selectedKey = selected ? format(selected, DAY_KEY) : null;
  const minDay = min?.slice(0, 10);
  const minTime = min?.slice(11);
  const markByDay = new Map(marks.map((m) => [m.day, m.label]));
  // Обмеження часу діють лише в день `min`
  const timeLimited = Boolean(minDay && (selectedKey ?? todayKey) === minDay && minTime);
  const [minHour, minMinute] = (minTime ?? "00:00").split(":");

  function commit(next: string) {
    if (controlled === undefined) setInner(next);
    onValueChange?.(next);
  }

  function pickDay(day: Date) {
    commit(clampToMin(`${format(day, DAY_KEY)}T${time}`, min));
    if (!isSameMonth(day, month)) setMonth(startOfMonth(day));
  }

  function pickTime(nextHour: string, nextMinute: string) {
    commit(clampToMin(`${selectedKey ?? minDay ?? todayKey}T${nextHour}:${nextMinute}`, min));
  }

  function onOpenChange(next: boolean) {
    if (next) setMonth(startOfMonth(selected ?? parseValue(min ?? "") ?? new Date()));
    setOpen(next);
  }

  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(month), { weekStartsOn: 1 }),
    end: endOfWeek(endOfMonth(month), { weekStartsOn: 1 }),
  });

  const timeSelect =
    "h-10 w-full min-w-0 appearance-none rounded-xl border border-hairline bg-canvas pr-7 pl-3 text-base lining-nums tabular-nums text-ink outline-none focus-visible:border-sage focus-visible:ring-2 focus-visible:ring-sage-light/60 sm:h-9 sm:text-sm";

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
            "flex h-11 w-full min-w-0 items-center gap-2.5 rounded-xl border border-hairline bg-canvas px-3 text-left text-base transition-colors outline-none hover:border-sage/60 focus-visible:border-sage focus-visible:ring-2 focus-visible:ring-sage-light/60 data-invalid:border-rose data-[state=open]:border-sage sm:h-9 sm:text-sm",
            className
          )}
        >
          <CalendarDays className="size-4 shrink-0 text-sage-deep" strokeWidth={1.5} />
          <span className={cn("min-w-0 flex-1 truncate lining-nums tabular-nums", !selected && "text-ink-muted")}>
            {selected ? format(selected, "d MMMM yyyy, HH:mm", { locale: uk }) : placeholder}
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-76 max-w-[calc(100vw-2rem)]">
        <div className="flex items-center justify-between gap-2">
          <Button type="button" variant="ghost" size="icon-sm" aria-label="Попередній місяць" onClick={() => setMonth((m) => subMonths(m, 1))}>
            <ChevronLeft strokeWidth={1.5} />
          </Button>
          <p className="text-base font-semibold text-ink capitalize" aria-live="polite">
            {format(month, "LLLL yyyy", { locale: uk })}
          </p>
          <Button type="button" variant="ghost" size="icon-sm" aria-label="Наступний місяць" onClick={() => setMonth((m) => addMonths(m, 1))}>
            <ChevronRight strokeWidth={1.5} />
          </Button>
        </div>

        <div className="mt-3 grid grid-cols-7 gap-y-1 text-center" role="grid">
          {WEEKDAYS.map((d) => (
            <span key={d} className="pb-1 text-[11px] font-semibold tracking-[0.12em] text-ink-muted uppercase">
              {d}
            </span>
          ))}
          {days.map((day) => {
            const key = format(day, DAY_KEY);
            const disabled = Boolean(minDay && key < minDay);
            const isSelected = key === selectedKey;
            const isToday = key === todayKey;
            const mark = markByDay.get(key);
            const outside = !isSameMonth(day, month);
            return (
              <button
                key={key}
                type="button"
                disabled={disabled}
                onClick={() => pickDay(day)}
                title={mark}
                aria-pressed={isSelected}
                aria-label={`${format(day, "d MMMM yyyy", { locale: uk })}${mark ? ` — ${mark}` : ""}`}
                className={cn(
                  "relative mx-auto flex size-9 items-center justify-center rounded-full text-[15px] lining-nums tabular-nums transition-colors outline-none focus-visible:ring-2 focus-visible:ring-sage-light/60 disabled:cursor-not-allowed disabled:text-ink-faint/70 disabled:line-through disabled:decoration-ink-faint/50",
                  outside ? "text-ink-faint" : "text-ink",
                  !isSelected && !disabled && "hover:bg-sage-light/20",
                  mark && !isSelected && "bg-rose/45",
                  isToday && !isSelected && "font-semibold text-sage-deep ring-1 ring-sage/50",
                  isSelected && "bg-sage font-semibold text-on-accent"
                )}
              >
                {format(day, "d")}
              </button>
            );
          })}
        </div>

        {marks.length ? (
          <ul className="mt-3 grid gap-1 text-[13px] text-ink-muted">
            {marks.map((m) => (
              <li key={m.label} className="flex items-center gap-2">
                <span className="size-2 shrink-0 rounded-full bg-rose" aria-hidden />
                {m.label}: {format(parse(m.day, DAY_KEY, new Date()), "d MMMM yyyy", { locale: uk })}
              </li>
            ))}
          </ul>
        ) : null}

        {/* Футер у два рядки: час на всю ширину, кнопки — під ним; нічого не виходить за рамку */}
        <div className="mt-4 grid gap-3 border-t border-hairline pt-4">
          <fieldset className="grid min-w-0 gap-1.5">
            <legend className="mb-1.5 text-[11px] font-semibold tracking-[0.12em] text-ink-muted uppercase">
              Час (24 год)
            </legend>
            <div className="flex min-w-0 items-center gap-2">
              <div className="relative min-w-0 flex-1">
                <select
                  aria-label="Години"
                  value={hour}
                  onChange={(e) => pickTime(e.target.value, minute)}
                  className={timeSelect}
                >
                  {HOURS.map((h) => (
                    <option key={h} value={h} disabled={timeLimited && h < minHour}>
                      {h}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-ink-muted" strokeWidth={1.5} />
              </div>
              <span className="text-lg font-semibold text-ink-muted" aria-hidden>
                :
              </span>
              <div className="relative min-w-0 flex-1">
                <select
                  aria-label="Хвилини"
                  value={minute}
                  onChange={(e) => pickTime(hour, e.target.value)}
                  className={timeSelect}
                >
                  {MINUTES.map((m) => (
                    <option key={m} value={m} disabled={timeLimited && hour === minHour && m < minMinute}>
                      {m}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-ink-muted" strokeWidth={1.5} />
              </div>
            </div>
          </fieldset>
          <div className="flex min-w-0 flex-wrap items-center justify-end gap-2">
            {value ? (
              <Button type="button" variant="ghost" className="h-9 rounded-xl px-3" onClick={() => commit("")}>
                Очистити
              </Button>
            ) : null}
            <Button type="button" className="h-9 rounded-xl px-4" onClick={() => setOpen(false)}>
              Готово
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
