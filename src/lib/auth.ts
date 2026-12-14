import NextAuth from "next-auth";
import type { Provider } from "next-auth/providers";
import Google from "next-auth/providers/google";
import Resend from "next-auth/providers/resend";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { signInEmail } from "@/emails/sign-in";

export const isGoogleEnabled = Boolean(
  process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET,
);

const providers: Provider[] = [
  Resend({
    // Ключ потрібен провайдеру формально; фактичне надсилання — через sendEmail,
    // який у dev без ключа виводить посилання в консоль.
    apiKey: process.env.RESEND_API_KEY || "dev",
    from: process.env.EMAIL_FROM ?? "Venio <onboarding@resend.dev>",
    async sendVerificationRequest({ identifier, url }) {
      const { host } = new URL(url);
      await sendEmail({ to: identifier, ...signInEmail({ url, host }) });
    },
  }),
];

if (isGoogleEnabled) {
  providers.push(Google({ allowDangerousEmailAccountLinking: true }));
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "database" },
  providers,
  pages: {
    signIn: "/login",
    verifyRequest: "/verify-request",
    error: "/login",
  },
  callbacks: {
    // Віддаємо клієнту лише безпечні поля (без sessionToken та службових даних).
    session({ session, user }) {
      return {
        expires: session.expires,
        user: { id: user.id, name: user.name, email: user.email, image: user.image },
      } as typeof session;
    },
  },
  trustHost: true,
});
