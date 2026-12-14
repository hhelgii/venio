import type { Metadata } from "next";
import Link from "next/link";
import { MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "Перевірте пошту" };

export default function VerifyRequestPage() {
  return (
    <Card className="text-center">
      <CardHeader>
        <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <MailCheck className="size-6" />
        </div>
        <CardTitle className="text-xl">Перевірте пошту</CardTitle>
        <CardDescription>
          Ми надіслали посилання для входу. Відкрийте лист і натисніть «Увійти у Venio».
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button asChild variant="ghost" className="h-11 w-full">
          <Link href="/login">Ввести інший email</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
