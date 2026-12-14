import { z } from "zod";

const optionalName = z
  .string()
  .trim()
  .max(80, "Максимум 80 символів")
  .transform((v) => (v === "" ? null : v));

export const genderSchema = z.enum(["MALE", "FEMALE", "UNSPECIFIED"]);
export const attendanceSchema = z.enum(["PENDING", "CONFIRMED", "DECLINED"]);

export const newGuestSchema = z.object({
  firstName: z.string().trim().min(1, "Вкажіть ім'я").max(80, "Максимум 80 символів"),
  lastName: optionalName,
  gender: genderSchema,
});

/** Схема для кожного поля, яке можна редагувати inline. */
export const guestFieldSchemas = {
  firstName: z.string().trim().min(1, "Ім'я не може бути порожнім").max(80, "Максимум 80 символів"),
  lastName: optionalName,
  vocativeName: optionalName,
  gender: genderSchema,
  attendance: attendanceSchema,
  needsHotel: z.boolean().nullable(),
  needsTransport: z.boolean().nullable(),
  comment: z
    .string()
    .trim()
    .max(1000, "Максимум 1000 символів")
    .transform((v) => (v === "" ? null : v)),
} as const;

export const invitationLabelSchema = z
  .string()
  .trim()
  .max(80, "Максимум 80 символів")
  .transform((v) => (v === "" ? null : v));
