"use client";

import { startTransition, useActionState, useEffect, useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Field, fieldControl } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { DEFAULT_TIMEZONE, EVENT_TYPE_LABELS, EVENT_TYPES, TIMEZONES } from "@/lib/events";
import { cn } from "@/lib/utils";
import type { EventFormValues } from "@/lib/validations/event";
import { initialActionState, type ActionResult } from "@/server/actions/types";

type EventFormProps = {
  action: (prev: ActionResult, formData: FormData) => Promise<ActionResult>;
  defaultValues?: Partial<EventFormValues>;
  submitLabel: string;
};

export function EventForm({ action, defaultValues = {}, submitLabel }: EventFormProps) {
  const [state, formAction, pending] = useActionState(action, initialActionState);
  const [type, setType] = useState(defaultValues.type ?? "WEDDING");
  const [timezone, setTimezone] = useState(defaultValues.timezone ?? DEFAULT_TIMEZONE);
  const errors = state.ok ? {} : (state.fieldErrors ?? {});
  const err = (key: string) => errors[key]?.[0];

  useEffect(() => {
    if (state.ok && state.message) toast.success(state.message);
    if (!state.ok) toast.error(state.error);
  }, [state]);

  // onSubmit замість action={...}: React 19 скидає форму після action,
  // а нам потрібно зберегти введені дані при помилках валідації.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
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
        <h2 className="text-base font-semibold">Основне</h2>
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
        <h2 className="text-base font-semibold">Дата та час</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="startsAt" label="Початок" error={err("startsAt")}>
            <Input
              id="startsAt"
              name="startsAt"
              type="datetime-local"
              defaultValue={defaultValues.startsAt}
              className={fieldControl}
              {...invalid("startsAt")}
            />
          </Field>
          <Field id="endsAt" label="Завершення" error={err("endsAt")}>
            <Input
              id="endsAt"
              name="endsAt"
              type="datetime-local"
              defaultValue={defaultValues.endsAt}
              className={fieldControl}
              {...invalid("endsAt")}
            />
          </Field>
          <Field
            id="rsvpDeadline"
            label="Деактивувати запрошення після"
            hint="Після цієї дати гості бачать запрошення лише для перегляду й не можуть змінити відповідь. Для окремого запрошення можна задати власну дату."
            error={err("rsvpDeadline")}
          >
            <Input
              id="rsvpDeadline"
              name="rsvpDeadline"
              type="datetime-local"
              defaultValue={defaultValues.rsvpDeadline}
              className={fieldControl}
              {...invalid("rsvpDeadline")}
            />
          </Field>
        </div>
      </section>

      <section className="grid gap-4">
        <h2 className="text-base font-semibold">Локація</h2>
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
