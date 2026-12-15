import { z } from "zod";

export const PASSWORD_MIN = 8;
/** bcrypt враховує лише перші 72 байти — довші паролі відхиляємо явно. */
const PASSWORD_MAX_BYTES = 72;

export const emailSchema = z.string().trim().toLowerCase().pipe(z.email("Введіть коректну email-адресу"));

export const newPasswordSchema = z
  .string()
  .min(PASSWORD_MIN, `Пароль має містити щонайменше ${PASSWORD_MIN} символів`)
  .refine((v) => new TextEncoder().encode(v).length <= PASSWORD_MAX_BYTES, "Пароль задовгий (до 72 байтів)")
  .refine((v) => v.trim().length > 0, "Пароль не може складатися з пробілів");

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Введіть пароль").max(200),
});

const passwordsMatch = {
  path: ["confirmPassword"],
  message: "Паролі не збігаються",
};

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .max(80, "Максимум 80 символів")
      .transform((v) => (v === "" ? null : v)),
    email: emailSchema,
    password: newPasswordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, passwordsMatch);

export const resetPasswordSchema = z
  .object({
    token: z.string().min(20).max(200),
    password: newPasswordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, passwordsMatch);
