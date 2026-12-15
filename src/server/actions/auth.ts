"use server";

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { z } from "zod";
import { passwordResetEmail } from "@/emails/password-reset";
import { Prisma } from "@/generated/prisma/client";
import { signIn, signOut } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { hashPassword } from "@/lib/password";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";
import { safeCallbackUrl } from "@/lib/session";
import { absoluteUrl } from "@/lib/site";
import { generateToken, hashToken } from "@/lib/tokens";
import { emailSchema, loginSchema, registerSchema, resetPasswordSchema } from "@/lib/validations/auth";

export type AuthFormState = {
  error?: string;
  fieldErrors?: Partial<Record<string, string[]>>;
  /** Успішне повідомлення (напр. «лист надіслано») */
  message?: string;
  /** Введений email — щоб не губити його після помилки */
  email?: string;
};

const RESET_TTL_MS = 60 * 60 * 1000;
const TOO_MANY = "Забагато спроб. Спробуйте за кілька хвилин.";

const field = (formData: FormData, key: string) => String(formData.get(key) ?? "");

function fieldErrors(error: z.ZodError) {
  return z.flattenError(error).fieldErrors as Partial<Record<string, string[]>>;
}

/** Вхід через Credentials; redirect від Next.js має пройти далі, помилки Auth.js — ні. */
async function signInWithCredentials(email: string, password: string, redirectTo: string): Promise<AuthFormState> {
  try {
    await signIn("credentials", { email, password, redirectTo });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Неправильний email або пароль", email };
    }
    throw error;
  }
  return {};
}

// ───────────── Вхід ─────────────

export async function loginAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = loginSchema.safeParse({ email: field(formData, "email"), password: field(formData, "password") });
  if (!parsed.success) {
    return { error: "Перевірте email і пароль", fieldErrors: fieldErrors(parsed.error), email: field(formData, "email") };
  }
  const { email, password } = parsed.data;

  const ip = await clientIp();
  if (!rateLimit(`login:ip:${ip}`, 30, 15 * 60 * 1000) || !rateLimit(`login:email:${email}`, 10, 15 * 60 * 1000)) {
    return { error: TOO_MANY, email };
  }

  return signInWithCredentials(email, password, safeCallbackUrl(formData.get("callbackUrl")));
}

// ───────────── Реєстрація ─────────────

export async function registerAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = registerSchema.safeParse({
    name: field(formData, "name"),
    email: field(formData, "email"),
    password: field(formData, "password"),
    confirmPassword: field(formData, "confirmPassword"),
  });
  if (!parsed.success) {
    return { error: "Перевірте правильність заповнення форми", fieldErrors: fieldErrors(parsed.error), email: field(formData, "email") };
  }
  const { name, email, password } = parsed.data;

  if (!rateLimit(`register:ip:${await clientIp()}`, 10, 60 * 60 * 1000)) return { error: TOO_MANY, email };

  const exists = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (exists) {
    return {
      error: "Обліковий запис з цим email уже існує. Увійдіть або відновіть пароль.",
      fieldErrors: { email: ["Email уже зареєстровано"] },
      email,
    };
  }

  try {
    await prisma.user.create({
      data: { name, email, passwordHash: await hashPassword(password), passwordChangedAt: new Date() },
    });
  } catch (error) {
    // Паралельна реєстрація з тим самим email
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: "Обліковий запис з цим email уже існує.", email };
    }
    throw error;
  }

  return signInWithCredentials(email, password, safeCallbackUrl(formData.get("callbackUrl")));
}

// ───────────── Відновлення пароля ─────────────

export async function requestPasswordResetAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = emailSchema.safeParse(field(formData, "email"));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Некоректний email", email: field(formData, "email") };
  }
  const email = parsed.data;
  // Однакова відповідь незалежно від того, чи існує обліковий запис
  const done: AuthFormState = {
    message: "Якщо обліковий запис з цим email існує, ми надіслали на нього посилання для встановлення пароля.",
    email,
  };

  if (!rateLimit(`reset:ip:${await clientIp()}`, 10, 60 * 60 * 1000) || !rateLimit(`reset:email:${email}`, 3, 60 * 60 * 1000)) {
    return { error: TOO_MANY, email };
  }

  const user = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (!user) return done;

  const token = generateToken();
  await prisma.$transaction([
    prisma.passwordResetToken.deleteMany({ where: { userId: user.id, usedAt: null } }),
    prisma.passwordResetToken.create({
      data: { userId: user.id, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + RESET_TTL_MS) },
    }),
  ]);

  try {
    await sendEmail({ to: email, ...passwordResetEmail({ url: absoluteUrl(`/reset-password?token=${token}`) }) });
  } catch (error) {
    console.error("[auth] password reset email failed", error);
    return { error: "Не вдалося надіслати лист. Спробуйте пізніше.", email };
  }
  return done;
}

export async function resetPasswordAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = resetPasswordSchema.safeParse({
    token: field(formData, "token"),
    password: field(formData, "password"),
    confirmPassword: field(formData, "confirmPassword"),
  });
  if (!parsed.success) {
    return { error: "Перевірте пароль", fieldErrors: fieldErrors(parsed.error) };
  }

  const now = new Date();
  const record = await prisma.passwordResetToken.findUnique({
    where: { tokenHash: hashToken(parsed.data.token) },
    select: { id: true, userId: true, expiresAt: true, usedAt: true },
  });
  if (!record || record.usedAt || record.expiresAt < now) {
    return { error: "Посилання недійсне або застаріло. Запросіть нове." };
  }

  const passwordHash = await hashPassword(parsed.data.password);
  // Позначаємо токен використаним атомарно — повторне надсилання форми не спрацює
  const claimed = await prisma.passwordResetToken.updateMany({
    where: { id: record.id, usedAt: null },
    data: { usedAt: now },
  });
  if (claimed.count === 0) return { error: "Посилання вже використано. Запросіть нове." };

  const user = await prisma.user.findUniqueOrThrow({ where: { id: record.userId }, select: { emailVerified: true } });
  await prisma.$transaction([
    prisma.user.update({
      where: { id: record.userId },
      // Лист дійшов — адресу підтверджено. Усі попередні сесії стають недійсними.
      data: { passwordHash, passwordChangedAt: now, emailVerified: user.emailVerified ?? now },
    }),
    prisma.passwordResetToken.deleteMany({ where: { userId: record.userId, id: { not: record.id } } }),
  ]);

  redirect("/login?reset=1");
}

// ───────────── Інше ─────────────

export async function signInWithGoogle(formData: FormData) {
  await signIn("google", { redirectTo: safeCallbackUrl(formData.get("callbackUrl")) });
}

export async function signOutAction(formData?: FormData) {
  await signOut({ redirectTo: safeCallbackUrl(formData?.get("callbackUrl"), "/") });
}
