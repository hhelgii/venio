"use server";

import { AuthError } from "next-auth";
import { z } from "zod";
import { signIn, signOut } from "@/lib/auth";
import { safeCallbackUrl } from "@/lib/session";

export type EmailSignInState = { error?: string };

const emailSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Введіть коректну email-адресу")),
});

export async function signInWithEmail(
  _prev: EmailSignInState,
  formData: FormData,
): Promise<EmailSignInState> {
  const parsed = emailSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Некоректна email-адреса" };
  }

  try {
    await signIn("resend", {
      email: parsed.data.email,
      redirectTo: safeCallbackUrl(formData.get("callbackUrl")),
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Не вдалося надіслати лист. Спробуйте ще раз пізніше." };
    }
    throw error; // redirect від Next.js має пройти далі
  }
  return {};
}

export async function signInWithGoogle(formData: FormData) {
  await signIn("google", { redirectTo: safeCallbackUrl(formData.get("callbackUrl")) });
}

export async function signOutAction(formData?: FormData) {
  await signOut({ redirectTo: safeCallbackUrl(formData?.get("callbackUrl"), "/") });
}
