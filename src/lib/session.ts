import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

/** Поточна сесія (кешується в межах одного запиту). */
export const getSession = cache(async () => auth());

/** Повертає користувача або перенаправляє на /login. */
export async function requireUser() {
  const session = await getSession();
  if (!session?.user?.id) redirect("/login");
  return session.user;
}

/** Дозволяє лише внутрішні відносні шляхи як callbackUrl (захист від open redirect). */
export function safeCallbackUrl(value: unknown, fallback = "/dashboard") {
  if (typeof value !== "string") return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  return value;
}
