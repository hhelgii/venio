import { z } from "zod";
import { EVENT_TYPES, TIMEZONES } from "@/lib/events";
import { localInputToDate } from "@/lib/dates";
import { DEFAULT_TEMPLATE, isTemplateKey } from "@/templates/registry";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Максимум ${max} символів`)
    .transform((v) => (v === "" ? null : v));

const optionalUrl = z
  .string()
  .trim()
  .max(2000)
  .transform((v) => (v === "" ? null : v))
  .refine((v) => v === null || /^https?:\/\/\S+$/i.test(v), "Посилання має починатися з http:// або https://");

const localDateTime = z
  .string()
  .trim()
  .refine((v) => v === "" || /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v), "Некоректна дата");

export const eventFormSchema = z
  .object({
    title: z.string().trim().min(2, "Вкажіть назву події").max(120, "Максимум 120 символів"),
    type: z.enum(EVENT_TYPES as [string, ...string[]], "Оберіть тип події"),
    // Порожнє/відсутнє значення → шаблон за замовчуванням; невідомий ключ — помилка
    templateKey: z
      .string()
      .optional()
      .transform((v) => v || DEFAULT_TEMPLATE)
      .refine(isTemplateKey, "Оберіть шаблон запрошення"),
    description: optionalText(2000),
    timezone: z.string().refine((v) => TIMEZONES.some((tz) => tz.value === v), "Оберіть часовий пояс"),
    startsAt: localDateTime,
    endsAt: localDateTime,
    rsvpDeadline: localDateTime,
    locationName: optionalText(200),
    locationAddress: optionalText(300),
    locationUrl: optionalUrl,
  })
  .transform((data, ctx) => {
    const toDate = (value: string, path: string) => {
      if (!value) return null;
      const date = localInputToDate(value, data.timezone);
      if (!date) ctx.addIssue({ code: "custom", path: [path], message: "Некоректна дата" });
      return date;
    };
    const startsAt = toDate(data.startsAt, "startsAt");
    const endsAt = toDate(data.endsAt, "endsAt");
    const rsvpDeadline = toDate(data.rsvpDeadline, "rsvpDeadline");

    if (endsAt && !startsAt) {
      ctx.addIssue({ code: "custom", path: ["startsAt"], message: "Вкажіть час початку" });
    }
    if (startsAt && endsAt && endsAt < startsAt) {
      ctx.addIssue({ code: "custom", path: ["endsAt"], message: "Завершення не може бути раніше за початок події" });
    }
    if (startsAt && rsvpDeadline && rsvpDeadline > startsAt) {
      ctx.addIssue({ code: "custom", path: ["rsvpDeadline"], message: "Дедлайн відповіді має бути до початку події" });
    }

    return { ...data, type: data.type as (typeof EVENT_TYPES)[number], startsAt, endsAt, rsvpDeadline };
  });

export type EventFormValues = z.input<typeof eventFormSchema>;

export const inviteFormSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Введіть коректну email-адресу")),
});
