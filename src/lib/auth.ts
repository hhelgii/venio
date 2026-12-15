import NextAuth from "next-auth";
import type { Provider } from "next-auth/providers";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import { loginSchema } from "@/lib/validations/auth";

export const isGoogleEnabled = Boolean(
  process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET,
);

const providers: Provider[] = [
  Credentials({
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Пароль", type: "password" },
    },
    async authorize(credentials) {
      const parsed = loginSchema.safeParse(credentials);
      if (!parsed.success) return null;

      const user = await prisma.user.findUnique({
        where: { email: parsed.data.email },
        select: { id: true, name: true, email: true, image: true, passwordHash: true },
      });
      // verifyPassword виконується й для неіснуючого користувача (сталий час відповіді)
      const valid = await verifyPassword(parsed.data.password, user?.passwordHash);
      if (!user || !valid) return null;

      return { id: user.id, name: user.name, email: user.email, image: user.image };
    },
  }),
];

if (isGoogleEnabled) {
  // Без allowDangerousEmailAccountLinking: інакше хтось міг би зареєструватися з паролем
  // на чужий email і зберегти доступ після того, як власник увійде через Google.
  providers.push(Google);
}

type AppToken = { sub?: string; authAt?: number; name?: string | null; email?: string | null; picture?: string | null };

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  // Credentials-провайдер в Auth.js працює лише з JWT-сесіями.
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  providers,
  pages: {
    signIn: "/login",
    error: "/login",
  },
  callbacks: {
    /**
     * Викликається при вході та при кожному читанні сесії. Звіряємо токен з БД:
     * видалений користувач або зміна пароля після входу → сесію анульовано (null).
     */
    async jwt({ token, user }) {
      const t = token as typeof token & AppToken;
      if (user?.id) {
        t.sub = user.id;
        t.authAt = Date.now();
        return t;
      }
      if (!t.sub) return null;

      const dbUser = await prisma.user.findUnique({
        where: { id: t.sub },
        select: { name: true, email: true, image: true, passwordChangedAt: true },
      });
      if (!dbUser) return null;
      if (dbUser.passwordChangedAt && dbUser.passwordChangedAt.getTime() > (t.authAt ?? 0)) return null;

      t.name = dbUser.name;
      t.email = dbUser.email;
      t.picture = dbUser.image;
      return t;
    },
    // Віддаємо клієнту лише безпечні поля.
    session({ session, token }) {
      return {
        expires: session.expires,
        user: { id: token.sub!, name: token.name ?? null, email: token.email ?? "", image: token.picture ?? null },
      } as typeof session;
    },
  },
  logger: {
    // Неправильний пароль і зіпсована/застаріла cookie — очікувані ситуації, не збої сервера
    error(error) {
      const type = (error as { type?: string }).type ?? error.name;
      if (type === "CredentialsSignin" || type === "JWTSessionError") return;
      console.error("[auth]", error);
    },
  },
  trustHost: true,
});
