import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/auth/auth-forms";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Новий пароль", referrer: "no-referrer" };

export default function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">Новий пароль</CardTitle>
        <CardDescription>Придумайте новий пароль для входу у Venio.</CardDescription>
      </CardHeader>
      <CardContent>
        <Suspense fallback={<Skeleton className="h-40 w-full" />}>
          <ResetPasswordBody searchParams={searchParams} />
        </Suspense>
      </CardContent>
    </Card>
  );
}

async function ResetPasswordBody({ searchParams }: Pick<PageProps<"/reset-password">, "searchParams">) {
  const { token } = await searchParams;
  if (typeof token !== "string" || token.length < 20) {
    return (
      <div className="grid gap-4 text-center">
        <p className="text-sm text-destructive">Посилання неповне або пошкоджене.</p>
        <Button asChild variant="outline" className="h-11">
          <Link href="/forgot-password">Запросити нове посилання</Link>
        </Button>
      </div>
    );
  }
  return <ResetPasswordForm token={token} />;
}
