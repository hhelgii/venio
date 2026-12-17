"use client";

import { startTransition, useActionState, useEffect, useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "@/lib/toast";
import { Field, fieldControl } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DateTimePicker, type CalendarMark } from "@/components/ui/date-time-picker";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { syncEnd } from "@/lib/dates";
import { DEFAULT_TIMEZONE, EVENT_TYPE_LABELS, EVENT_TYPES, TIMEZONES } from "@/lib/events";
import { cn } from "@/lib/utils";
import type { EventFormValues } from "@/lib/validations/event";
import { initialActionState, type ActionResult } from "@/server/actions/types";

const END_BEFORE_START = "Завершення не може бути раніше за початок події";

type EventFormProps = {
  action: (prev: ActionResult, formData: FormData) => Promise<ActionResult>;
  defaultValues?: Partial<EventFormValues>;
  /** Доступні шаблони запрошення (ключ + назва) */
  templates: { key: string; name: string }[];
  submitLabel: string;
};

export function EventForm({ action, defaultValues = {}, submitLabel, templates }: EventFormProps) {
  const [state, formAction, pending] = useActionState(action, initialActionState);
  const [type, setType] = useState(defaultValues.type ?? "WEDDING");
  const [templateKey, setTemplateKey] = useState(defaultValues.templateKey ?? templates[0]?.key ?? "");
  const [timezone, setTimezone] = useState(defaultValues.timezone ?? DEFAULT_TIMEZONE);
  const [startsAt, setStartsAt] = useState(defaultValues.startsAt ?? "");
  const [endsAt, setEndsAt] = useState(defaultValues.endsAt ?? "");
  const [rsvpDeadline, setRsvpDeadline] = useState(defaultValues.rsvpDeadline ?? "");
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  // Важливі дати підсвічуються в усіх календарях форми
  const marks: CalendarMark[] = [
    ...(startsAt ? [{ day: startsAt.slice(0, 10), label: "Дата події" }] : []),
    ...(rsvpDeadline ? [{ day: rsvpDeadline.slice(0, 10), label: "Дедлайн відповіді" }] : []),
  ];
  const errors = state.ok ? {} : (state.fieldErrors ?? {});
  const err = (key: string) => clientErrors[key] ?? errors[key]?.[0];

  /** Початок змінився: завершення підтягується на той самий день, якщо порожнє або раніше за початок. */
  function changeStart(next: string) {
    setStartsAt(next);
    setEndsAt((end) => syncEnd(next, end));
    setClientErrors({});
  }

  useEffect(() => {
    if (state.ok && state.message) toast.success(state.message);
    if (!state.ok) toast.error(state.error);
  }, [state]);

  // onSubmit замість action={...}: React 19 скидає форму після action,
  // а нам потрібно зберегти введені дані при помилках валідації.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Клієнтська перевірка діапазону (сервер перевіряє те саме)
    if (startsAt && endsAt && endsAt < startsAt) {
      setClientErrors({ endsAt: END_BEFORE_START });
      toast.error(END_BEFORE_START);
      return;
    }
    setClientErrors({});
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }

  const invalid = (key: string) => ({
    "aria-invalid": Boolean(err(key)) || undefined,
    "aria-describedby": err(key) ? `${key}-error` : undefined,
  });

  return (
    <form onSubmit={handleSubmit} className="grid gap-8" noValidate>
      <section className="grid gap-4">
        <h2 className="eyebrow">Основне</h2>
        <Field id="title" label="Назва події" error={err("title")}>
          <Input
            id="title"
            name="title"
            required
            maxLength={120}
            placeholder="Весілля Олени та Тараса"
            defaultValue={defaultValues.title}
            className={fieldControl}
            {...invalid("title")}
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="type" label="Тип події" error={err("type")}>
            <Select name="type" value={type} onValueChange={setType}>
              <SelectTrigger id="type" className={cn(fieldControl, "w-full")} {...invalid("type")}>
                <SelectValue>{EVENT_TYPE_LABELS[type as keyof typeof EVENT_TYPE_LABELS]}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {EVENT_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>
                    {EVENT_TYPE_LABELS[type]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field id="timezone" label="Часовий пояс" error={err("timezone")}>
            <Select name="timezone" value={timezone} onValueChange={setTimezone}>
              <SelectTrigger id="timezone" className={cn(fieldControl, "w-full")} {...invalid("timezone")}>
                <SelectValue>{TIMEZONES.find((tz) => tz.value === timezone)?.label}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {TIMEZONES.map((tz) => (
                  <SelectItem key={tz.value} value={tz.value}>
                    {tz.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </div>
        {/* TODO: майбутнє live-превʼю шаблону з введеними даними */}
        <Field id="templateKey" label="Шаблон запрошення" error={err("templateKey")}>
          <Select name="templateKey" value={templateKey} onValueChange={setTemplateKey}>
            <SelectTrigger id="templateKey" className={cn(fieldControl, "w-full")} {...invalid("templateKey")}>
              <SelectValue>{templates.find((t) => t.key === templateKey)?.name}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {templates.map((t) => (
                <SelectItem key={t.key} value={t.key}>
                  {t.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field id="description" label="Опис" hint="Кілька слів для гостей — необов'язково" error={err("description")}>
          <Textarea
            id="description"
            name="description"
            rows={4}
            maxLength={2000}
            defaultValue={defaultValues.description ?? ""}
            className="text-base sm:text-sm"
            {...invalid("description")}
          />
        </Field>
      </section>

      <section className="grid gap-4">
        <h2 className="eyebrow">Дата та час</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="startsAt" label="Початок" error={err("startsAt")}>
            <DateTimePicker
              id="startsAt"
              name="startsAt"
              value={startsAt}
              onValueChange={changeStart}
              defaultTime="16:00"
              marks={marks}
              invalid={Boolean(err("startsAt"))}
              describedBy={err("startsAt") ? "startsAt-error" : undefined}
            />
          </Field>
          <Field id="endsAt" label="Завершення" error={err("endsAt")}>
            <DateTimePicker
              id="endsAt"
              name="endsAt"
              value={endsAt}
              onValueChange={(next) => {
                setEndsAt(next);
                setClientErrors({});
              }}
              min={startsAt || undefined}
              defaultTime="23:00"
              marks={marks}
              invalid={Boolean(err("endsAt"))}
              describedBy={err("endsAt") ? "endsAt-error" : undefined}
            />
          </Field>
          <Field
            id="rsvpDeadline"
            label="Деактивувати запрошення після"
            hint="Після цієї дати гості бачать запрошення лише для перегляду й не можуть змінити відповідь. Для окремого запрошення можна задати власну дату."
            error={err("rsvpDeadline")}
          >
            <DateTimePicker
              id="rsvpDeadline"
              name="rsvpDeadline"
              value={rsvpDeadline}
              onValueChange={setRsvpDeadline}
              defaultTime="23:59"
              placeholder="Без обмеження"
              marks={marks}
              invalid={Boolean(err("rsvpDeadline"))}
              describedBy={err("rsvpDeadline") ? "rsvpDeadline-error" : undefined}
            />
          </Field>
        </div>
      </section>

      <section className="grid gap-4">
        <h2 className="eyebrow">Локація</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="locationName" label="Назва місця" error={err("locationName")}>
            <Input
              id="locationName"
              name="locationName"
              maxLength={200}
              placeholder="Ресторан «Липки»"
              defaultValue={defaultValues.locationName ?? ""}
              className={fieldControl}
              {...invalid("locationName")}
            />
          </Field>
          <Field id="locationAddress" label="Адреса" error={err("locationAddress")}>
            <Input
              id="locationAddress"
              name="locationAddress"
              maxLength={300}
              placeholder="м. Київ, вул. Хрещатик, 1"
              defaultValue={defaultValues.locationAddress ?? ""}
              className={fieldControl}
              {...invalid("locationAddress")}
            />
          </Field>
        </div>
        <Field
          id="locationUrl"
          label="Посилання на мапу"
          hint="Google Maps або інший сервіс"
          error={err("locationUrl")}
        >
          <Input
            id="locationUrl"
            name="locationUrl"
            type="url"
            inputMode="url"
            placeholder="https://maps.app.goo.gl/…"
            defaultValue={defaultValues.locationUrl ?? ""}
            className={fieldControl}
            {...invalid("locationUrl")}
          />
        </Field>
      </section>

      <div className="flex justify-end">
        <Button type="submit" disabled={pending} className="h-11 w-full sm:h-9 sm:w-auto sm:px-5">
          {pending ? <Loader2 className="animate-spin" /> : null}
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
