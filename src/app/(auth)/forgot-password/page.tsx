import type { Metadata } from "next";
import Link from "next/link";
import { ForgotPasswordForm } from "@/components/auth/auth-forms";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "Відновлення пароля" };

export default function ForgotPasswordPage() {
  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">Відновлення пароля</CardTitle>
        <CardDescription>
          Вкажіть email облікового запису — надішлемо посилання для встановлення нового пароля.
          Так само можна встановити пароль для старого облікового запису без пароля.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-5">
        <ForgotPasswordForm />
        <p className="text-center text-sm">
          <Link href="/login" className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
            Повернутися до входу
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
