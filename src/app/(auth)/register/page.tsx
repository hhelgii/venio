import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/auth/auth-forms";
import { GoogleSignIn } from "@/components/auth/google-sign-in";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getSession, safeCallbackUrl } from "@/lib/session";

export const metadata: Metadata = { title: "Реєстрація" };

export default function RegisterPage({ searchParams }: PageProps<"/register">) {
  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">Реєстрація у Venio</CardTitle>
        <CardDescription>Створіть обліковий запис, щоб планувати подію та запрошувати гостей.</CardDescription>
      </CardHeader>
      <CardContent>
        <Suspense
          fallback={
            <div className="grid gap-3">
              <Skeleton className="h-11 w-full" />
              <Skeleton className="h-11 w-full" />
              <Skeleton className="h-11 w-full" />
            </div>
          }
        >
          <RegisterOptions searchParams={searchParams} />
        </Suspense>
      </CardContent>
    </Card>
  );
}

async function RegisterOptions({ searchParams }: Pick<PageProps<"/register">, "searchParams">) {
  const params = await searchParams;
  const callbackUrl = safeCallbackUrl(params.callbackUrl);

  const session = await getSession();
  if (session?.user) redirect(callbackUrl);

  const loginHref = callbackUrl === "/dashboard/events" ? "/login" : `/login?callbackUrl=${encodeURIComponent(callbackUrl)}`;

  return (
    <div className="grid gap-5">
      <GoogleSignIn callbackUrl={callbackUrl} />
      <RegisterForm callbackUrl={callbackUrl} />
      <p className="text-center text-sm text-muted-foreground">
        Вже маєте обліковий запис?{" "}
        <Link href={loginHref} className="font-medium text-foreground underline-offset-4 hover:underline">
          Увійти
        </Link>
      </p>
    </div>
  );
}
