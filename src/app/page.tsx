import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";

// Тимчасова головна сторінка. Повноцінний лендінг — Крок 5.
export default function HomePage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex h-16 items-center justify-between px-4 sm:px-8">
        <Logo />
        <Button asChild variant="ghost">
          <Link href="/login">Увійти</Link>
        </Button>
      </header>
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-16 text-center">
        <h1 className="max-w-3xl font-serif text-4xl leading-tight font-semibold tracking-tight text-balance sm:text-6xl">
          Запрошення, які хочеться відкрити
        </h1>
        <p className="mt-5 max-w-xl text-base text-pretty text-muted-foreground sm:text-lg">
          Venio допомагає створювати персоналізовані онлайн-запрошення та збирати відповіді гостей
          на весілля, дні народження, ювілеї та вечірки.
        </p>
        <Button asChild size="lg" className="mt-8 h-12 px-6">
          <Link href="/login">
            Почати безкоштовно
            <ArrowRight />
          </Link>
        </Button>
      </main>
    </div>
  );
}
