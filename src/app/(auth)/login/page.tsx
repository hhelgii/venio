import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { EmailSignInForm } from "@/components/auth/email-sign-in-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { isGoogleEnabled } from "@/lib/auth";
import { getSession, safeCallbackUrl } from "@/lib/session";
import { signInWithGoogle } from "@/server/actions/auth";

export const metadata: Metadata = { title: "Вхід" };

const ERROR_MESSAGES: Record<string, string> = {
  Verification: "Посилання для входу недійсне або застаріло. Запросіть нове.",
  OAuthAccountNotLinked: "Цей email вже використовується з іншим способом входу.",
  AccessDenied: "Доступ заборонено.",
};

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="text-xl">Вхід у Venio</CardTitle>
        <CardDescription>Новий користувач? Обліковий запис створиться автоматично.</CardDescription>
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

  return (
    <div className="grid gap-5">
      {error ? (
        <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      {isGoogleEnabled ? (
        <>
          <form action={signInWithGoogle}>
            <input type="hidden" name="callbackUrl" value={callbackUrl} />
            <Button type="submit" variant="outline" className="h-11 w-full">
              <GoogleIcon />
              Продовжити з Google
            </Button>
          </form>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <Separator className="flex-1" />
            або
            <Separator className="flex-1" />
          </div>
        </>
      ) : null}

      <EmailSignInForm callbackUrl={callbackUrl} />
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

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.8-5.5 3.8-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.2 14.6 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12s4.4 9.8 9.8 9.8c5.7 0 9.4-4 9.4-9.6 0-.6-.1-1.1-.2-1.6H12z"
      />
    </svg>
  );
}
