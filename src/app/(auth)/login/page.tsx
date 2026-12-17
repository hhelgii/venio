import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/auth-forms";
import { GoogleSignIn } from "@/components/auth/google-sign-in";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getSession, safeCallbackUrl } from "@/lib/session";

export const metadata: Metadata = { title: "Вхід" };

const ERROR_MESSAGES: Record<string, string> = {
  OAuthAccountNotLinked: "Цей email уже зареєстровано з паролем. Увійдіть за email і паролем.",
  AccessDenied: "Доступ заборонено.",
};

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">Вхід у Venio</CardTitle>
        <CardDescription>Увійдіть за email і паролем.</CardDescription>
      </CardHeader>
      <CardContent>
        <Suspense fallback={<LoginSkeleton />}>
          <LoginOptions searchParams={searchParams} />
        </Suspense>
      </CardContent>
    </Card>
  );
}

async function LoginOptions({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  const params = await searchParams;
  const callbackUrl = safeCallbackUrl(params.callbackUrl);

  const session = await getSession();
  if (session?.user) redirect(callbackUrl);

  const errorKey = typeof params.error === "string" ? params.error : undefined;
  const error = errorKey ? (ERROR_MESSAGES[errorKey] ?? "Не вдалося увійти. Спробуйте ще раз.") : null;
  const notice = params.reset === "1" ? "Пароль змінено. Увійдіть з новим паролем." : undefined;
  const registerHref = callbackUrl === "/dashboard/events" ? "/register" : `/register?callbackUrl=${encodeURIComponent(callbackUrl)}`;

  return (
    <div className="grid gap-5">
      {error ? (
        <p role="alert" className="rounded-2xl bg-blush/50 px-4 py-3 text-sm text-[#6e343c]">
          {error}
        </p>
      ) : null}
      <GoogleSignIn callbackUrl={callbackUrl} />
      <LoginForm callbackUrl={callbackUrl} notice={notice} />
      <p className="text-center text-sm text-muted-foreground">
        Ще немає облікового запису?{" "}
        <Link href={registerHref} className="font-medium text-foreground underline-offset-4 hover:underline">
          Зареєструватися
        </Link>
      </p>
    </div>
  );
}

function LoginSkeleton() {
  return (
    <div className="grid gap-3">
      <Skeleton className="h-4 w-12" />
      <Skeleton className="h-11 w-full" />
      <Skeleton className="h-11 w-full" />
    </div>
  );
}
