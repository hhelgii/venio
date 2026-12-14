import "server-only";
import { Resend } from "resend";

const apiKey = process.env.RESEND_API_KEY;

export const resend = apiKey ? new Resend(apiKey) : null;
export const emailFrom = process.env.EMAIL_FROM ?? "Venio <onboarding@resend.dev>";

type SendEmailInput = {
  to: string | string[];
  subject: string;
  html: string;
  text: string;
};

/**
 * Надсилає лист через Resend. Без RESEND_API_KEY (локальна розробка)
 * лист не надсилається, а виводиться в консоль сервера.
 */
export async function sendEmail({ to, subject, html, text }: SendEmailInput) {
  if (!resend) {
    console.info(
      `\n[email:dev] To: ${Array.isArray(to) ? to.join(", ") : to}\n[email:dev] Subject: ${subject}\n${text}\n`,
    );
    return;
  }

  const { error } = await resend.emails.send({ from: emailFrom, to, subject, html, text });
  if (error) {
    throw new Error(`Resend error: ${error.message}`);
  }
}
