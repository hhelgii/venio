import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

/**
 * Поточна сесія (кешується в межах одного запиту).
 * connection() явно позначає читання як request-time (Cache Components):
 * Auth.js усередині використовує crypto/Date, які не можна пререндерити.
 */
export const getSession = cache(async () => {
  await connection();
  return auth();
});

/** Повертає користувача або перенаправляє на /login. */
export async function requireUser() {
  const session = await getSession();
  if (!session?.user?.id) redirect("/login");
  return session.user;
}

/** Дозволяє лише внутрішні відносні шляхи як callbackUrl (захист від open redirect). */
export function safeCallbackUrl(value: unknown, fallback = "/dashboard/events") {
  if (typeof value !== "string") return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  return value;
}
