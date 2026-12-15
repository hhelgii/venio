import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

/**
 * Захист /dashboard/*: повна перевірка сесії ще до рендеру — підпис JWT,
 * існування користувача в БД і чи не змінювався пароль після входу (див. callbacks.jwt).
 * Недійсна/підроблена cookie → 307 на /login (Auth.js заодно прибирає зіпсовану cookie).
 *
 * Це перший рубіж, а не єдиний: layout дашборду і кожна серверна дія
 * окремо перевіряють користувача (requireUser / requireEventMember).
 */
export const proxy = auth((request) => {
  if (request.auth?.user) return NextResponse.next();

  const loginUrl = new URL("/login", request.nextUrl);
  loginUrl.searchParams.set("callbackUrl", request.nextUrl.pathname + request.nextUrl.search);
  return NextResponse.redirect(loginUrl);
});

export const config = {
  matcher: ["/dashboard/:path*"],
};
