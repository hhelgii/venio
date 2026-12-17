import { z } from "zod";
import { ALL_SALUTATION_PREFIXES } from "@/lib/greeting";

const optionalName = z
  .string()
  .trim()
  .max(80, "Максимум 80 символів")
  .transform((v) => (v === "" ? null : v));

export const genderSchema = z.enum(["MALE", "FEMALE"], "Оберіть стать гостя");
export const formalitySchema = z.enum(["TY", "VY"]);
export const attendanceSchema = z.enum(["PENDING", "CONFIRMED", "DECLINED"]);

export const newGuestSchema = z.object({
  firstName: z.string().trim().min(1, "Вкажіть ім'я").max(80, "Максимум 80 символів"),
  lastName: optionalName,
  vocativeName: optionalName,
  gender: genderSchema,
  formality: formalitySchema,
});

/** Схема для кожного поля, яке можна редагувати inline. */
export const guestFieldSchemas = {
  firstName: z.string().trim().min(1, "Ім'я не може бути порожнім").max(80, "Максимум 80 символів"),
  lastName: optionalName,
  vocativeName: optionalName,
  gender: genderSchema,
  formality: formalitySchema,
  attendance: attendanceSchema,
  needsHotel: z.boolean().nullable(),
  needsTransport: z.boolean().nullable(),
  comment: z
    .string()
    .trim()
    .max(1000, "Максимум 1000 символів")
    .transform((v) => (v === "" ? null : v)),
} as const;

/** Усі поля гостя з модального вікна редагування — одна перевірка, один запит. */
export const guestUpdateSchema = z.object(guestFieldSchemas);
export type GuestUpdateInput = z.input<typeof guestUpdateSchema>;

/** Власне звертання в шапці запрошення ("Дорога родино Коваленків!"); порожнє → з імен. */
export const customSalutationSchema = z
  .string()
  .trim()
  .max(120, "Максимум 120 символів")
  .transform((v) => (v === "" ? null : v));

/** Значення <input type="datetime-local"> або порожній рядок (= дедлайн події). */
export const localDateTimeSchema = z
  .string()
  .trim()
  .refine((v) => v === "" || /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v), "Некоректна дата");

/** Вступне слово зі списку ("Дорогий", "Шановні"…); "" → за замовчуванням. */
export const salutationPrefixSchema = z
  .string()
  .trim()
  .refine((v) => v === "" || ALL_SALUTATION_PREFIXES.includes(v), "Оберіть звертання зі списку")
  .transform((v) => (v === "" ? null : v));

export const invitationSettingsSchema = z.object({
  salutationPrefix: salutationPrefixSchema,
  customSalutation: customSalutationSchema,
  expiresAt: localDateTimeSchema,
  /** Форма звертання для запрошення на одного гостя (зберігається в гостя) */
  formality: formalitySchema.optional(),
});

export type InvitationSettingsInput = z.input<typeof invitationSettingsSchema>;
