import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BellRing,
  Check,
  ClipboardList,
  Heart,
  Link2,
  MessageCircle,
  Smartphone,
  Sparkles,
  UserPlus,
  Users,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/site";
import { Ornament } from "@/templates/classic/ornament";

export const metadata: Metadata = {
  title: { absolute: "Venio — онлайн-запрошення та планування свят" },
  description: siteConfig.description,
  openGraph: {
    title: "Venio — онлайн-запрошення та планування свят",
    description: siteConfig.description,
    type: "website",
    locale: "uk_UA",
    siteName: "Venio",
  },
};

const features = [
  {
    icon: Sparkles,
    title: "Звертання на ім'я",
    text: "«Дорогі Олено та Тарасе!» — Venio сам формує привітання у кличному відмінку для однієї людини, пари чи цілої родини.",
  },
  {
    icon: Users,
    title: "Відповідь за кожного",
    text: "Одне посилання на сім'ю, але кожен гість відповідає окремо. Плюс питання про готель, трансфер і побажання.",
  },
  {
    icon: ClipboardList,
    title: "Таблиця гостей",
    text: "Редагуйте будь-яку клітинку прямо в таблиці, фільтруйте за відповідями й бачте статус кожного запрошення.",
  },
  {
    icon: UserPlus,
    title: "Плануйте разом",
    text: "Запросіть партнера чи співорганізатора — ви обоє матимете повний доступ до події.",
  },
  {
    icon: BellRing,
    title: "Сповіщення на пошту",
    text: "Щойно гості відповіли — усі організатори отримують лист із деталями.",
  },
  {
    icon: Smartphone,
    title: "Зручно в месенджерах",
    text: "Запрошення бездоганно відкривається в Telegram, Viber та Instagram — на будь-якому телефоні.",
  },
];

const steps = [
  { title: "Створіть подію", text: "Назва, дата, місце — дві хвилини." },
  { title: "Додайте гостей", text: "По одному або вставте список — звертання заповняться автоматично." },
  { title: "Надішліть посилання", text: "Оберіть сім'ю чи пару, створіть запрошення й скопіюйте посилання." },
  { title: "Отримуйте відповіді", text: "Хто прийде, кому потрібен готель — усе в одній таблиці." },
];

const eventTypes = ["Весілля", "День народження", "Ювілей", "Вечірка", "Хрестини", "Заручини", "Випускний", "Корпоратив"];

const faq = [
  {
    q: "Чи потрібно гостям реєструватися або встановлювати застосунок?",
    a: "Ні. Гість просто відкриває посилання в будь-якому браузері чи месенджері та відповідає за кілька секунд.",
  },
  {
    q: "Що, якщо в гостей змінилися плани?",
    a: "Гість може змінити відповідь за тим самим посиланням, а ви — відредагувати її в таблиці. Організатори отримають лист про оновлення.",
  },
  {
    q: "Скільки людей може керувати подією?",
    a: "Ви можете запросити партнера чи співорганізатора за email — кожен матиме повні права.",
  },
  {
    q: "Чи бачать гості відповіді інших гостей?",
    a: "Ні. Кожне посилання персональне: гість бачить лише своє запрошення й людей зі своєї групи.",
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 border-b border-transparent bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-6 px-4 sm:px-6">
          <Logo />
          <nav aria-label="Основна навігація" className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <a href="#features" className="hover:text-foreground">Можливості</a>
            <a href="#how" className="hover:text-foreground">Як це працює</a>
            <a href="#faq" className="hover:text-foreground">Питання</a>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Button asChild variant="ghost" className="h-10 sm:h-9">
              <Link href="/login">Увійти</Link>
            </Button>
            <Button asChild className="hidden h-9 sm:inline-flex">
              <Link href="/register">Створити запрошення</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[38rem] bg-[radial-gradient(60%_60%_at_70%_20%,color-mix(in_oklch,var(--primary)_14%,transparent),transparent)]"
          />
          <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 pt-12 pb-16 sm:px-6 md:pt-20 lg:grid-cols-[1.1fr_0.9fr] lg:pb-24">
            <div className="text-center lg:text-left">
              <p className="inline-flex items-center gap-2 rounded-full border bg-background/70 px-3 py-1 text-xs font-medium text-muted-foreground">
                <Heart className="size-3.5 text-primary" />
                Онлайн-запрошення та відповіді гостей
              </p>
              <h1 className="mt-6 font-serif text-[clamp(2.6rem,8vw,4.75rem)] leading-[1.02] font-semibold tracking-tight text-balance">
                Запрошення, які хочеться відкрити
              </h1>
              <p className="mx-auto mt-6 max-w-xl text-base text-pretty text-muted-foreground sm:text-lg lg:mx-0">
                Venio допомагає створити персональні онлайн-запрошення на весілля, день народження чи ювілей,
                зібрати відповіді гостей і тримати весь список під контролем — разом із партнером.
              </p>
              <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
                <Button asChild size="lg" className="h-12 w-full px-6 text-base sm:w-auto">
                  <Link href="/register">
                    Почати безкоштовно
                    <ArrowRight />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="h-12 w-full px-6 text-base sm:w-auto">
                  <a href="#how">Як це працює</a>
                </Button>
              </div>
              <ul className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-muted-foreground lg:justify-start">
                {["Без застосунків для гостей", "Українською", "Працює в месенджерах"].map((item) => (
                  <li key={item} className="flex items-center gap-1.5">
                    <Check className="size-4 text-primary" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <PhoneMockup />
          </div>
        </section>

        {/* Типи подій */}
        <section aria-label="Для яких подій" className="border-y bg-muted/40">
          <div className="mx-auto flex w-full max-w-6xl flex-wrap justify-center gap-2 px-4 py-6 sm:px-6">
            {eventTypes.map((type) => (
              <span key={type} className="rounded-full border bg-background px-4 py-1.5 text-sm">
                {type}
              </span>
            ))}
          </div>
        </section>

        {/* Можливості */}
        <section id="features" className="scroll-mt-16">
          <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6">
            <SectionHeading
              eyebrow="Можливості"
              title="Усе для запрошень — в одному місці"
              text="Від першого посилання до фінального списку гостей."
            />
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {features.map(({ icon: Icon, title, text }) => (
                <div key={title} className="rounded-3xl border bg-card p-6">
                  <div className="mb-4 flex size-11 items-center justify-center rounded-full bg-sage-light/30 text-sage-deep">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="text-lg font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Як це працює */}
        <section id="how" className="scroll-mt-16 border-y border-[#778c64]/20 bg-[#b3c395]/15 text-[#2e322a]">
          <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6">
            <SectionHeading eyebrow="Як це працює" title="Чотири кроки до списку гостей" tone="warm" />
            <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((step, index) => (
                <li key={step.title} className="rounded-2xl bg-[#fefcfa]/70 p-6 ring-1 ring-[#778c64]/20">
                  <span className="font-serif text-4xl font-semibold text-[#b59a76]">{index + 1}</span>
                  <h3 className="mt-3 text-lg font-semibold text-[#2e322a]">{step.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#74766c]">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Для кого */}
        <section>
          <div className="mx-auto grid w-full max-w-6xl gap-4 px-4 py-20 sm:px-6 md:grid-cols-2">
            <Audience
              icon={Heart}
              title="Для пар та іменинників"
              points={[
                "Красиве запрошення без дизайнера",
                "Ніяких таблиць у месенджерах — відповіді збираються самі",
                "Плануйте разом із партнером",
              ]}
            />
            <Audience
              icon={MessageCircle}
              title="Для організаторів свят"
              points={[
                "Кілька подій в одному акаунті",
                "Спільна робота з клієнтами",
                "Скоро: підрядники та бюджет події",
              ]}
            />
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-16 border-t">
          <div className="mx-auto w-full max-w-3xl px-4 py-20 sm:px-6">
            <SectionHeading eyebrow="Питання" title="Часті запитання" />
            <div className="mt-10 divide-y rounded-2xl border">
              {faq.map((item) => (
                <details key={item.q} className="group px-5 py-1">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">
                    {item.q}
                    <span className="text-xl text-muted-foreground transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="pb-4 text-sm leading-relaxed text-muted-foreground">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="px-4 pb-20 sm:px-6">
          <div className="mx-auto w-full max-w-6xl rounded-3xl bg-primary px-6 py-14 text-center text-primary-foreground sm:px-12">
            <h2 className="font-serif text-[clamp(2rem,6vw,3.25rem)] leading-tight font-semibold text-balance">
              Ваше свято починається із запрошення
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-primary-foreground/80">
              Створіть подію та надішліть перші запрошення вже сьогодні.
            </p>
            <Button asChild size="lg" variant="secondary" className="mt-8 h-12 px-6 text-base">
              <Link href="/register">
                Створити запрошення
                <ArrowRight />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:px-6">
          <Logo className="text-xl" />
          <p>© Venio — запрошення та планування свят</p>
        </div>
      </footer>
    </div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  text,
  tone = "default",
}: {
  eyebrow: string;
  title: string;
  text?: string;
  tone?: "default" | "warm";
}) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className={tone === "warm" ? "text-xs font-medium tracking-[0.25em] text-[#8a6f4e] uppercase" : "text-xs font-medium tracking-[0.25em] text-primary uppercase"}>
        {eyebrow}
      </p>
      <h2 className="mt-3 font-serif text-[clamp(2rem,5.5vw,3rem)] leading-tight font-semibold text-balance">{title}</h2>
      {text ? <p className="mt-3 text-muted-foreground">{text}</p> : null}
    </div>
  );
}

function Audience({ icon: Icon, title, points }: { icon: typeof Heart; title: string; points: string[] }) {
  return (
    <div className="rounded-3xl border bg-card p-8">
      <Icon className="size-6 text-primary" />
      <h3 className="mt-4 font-serif text-3xl font-semibold">{title}</h3>
      <ul className="mt-5 grid gap-3">
        {points.map((point) => (
          <li key={point} className="flex gap-3 text-muted-foreground">
            <Check className="mt-0.5 size-5 shrink-0 text-primary" />
            {point}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Статичний макет запрошення в рамці телефона (без зображень — швидко й чітко на будь-якому екрані). */
function PhoneMockup() {
  return (
    <div className="relative mx-auto w-full max-w-[320px]" aria-label="Приклад запрошення" role="img">
      <div className="absolute -inset-6 -z-10 rounded-[3rem] bg-blush/50 blur-2xl" aria-hidden />
      <div className="overflow-hidden rounded-[2.5rem] border-[10px] border-[#778c64] bg-[#fefcfa] shadow-float">
        <div className="flex flex-col items-center px-6 pt-12 pb-8 text-center text-[#2e322a]">
          <p className="text-[0.6rem] font-medium tracking-[0.3em] text-[#8a6f4e] uppercase">Запрошуємо на весілля</p>
          <Ornament className="my-4 w-28 text-[#b59a76]" />
          <p className="font-serif text-4xl leading-none font-semibold text-[#2e322a]">Олена</p>
          <p className="my-1 font-serif text-2xl text-[#b59a76] italic">&amp;</p>
          <p className="font-serif text-4xl leading-none font-semibold text-[#2e322a]">Тарас</p>
          <p className="mt-5 font-serif text-lg tracking-[0.15em] text-[#8a6f4e]">12 · 06 · 2027</p>
          <div className="mt-8 w-full rounded-2xl bg-[#fefcfa]/80 p-4 ring-1 ring-[#778c64]/20">
            <p className="font-serif text-xl font-semibold text-[#2e322a]">Дорогі Марто та Іване!</p>
            <p className="mt-2 text-xs leading-relaxed text-[#74766c]">
              З радістю запрошуємо вас розділити з нами цей день.
            </p>
            <div className="mt-4 grid gap-2 text-left text-xs">
              {["Марта", "Іван"].map((name, i) => (
                <div key={name} className="flex items-center justify-between gap-2">
                  <span className="font-medium">{name}</span>
                  <span className="flex gap-1">
                    <span className={i === 0 ? "rounded-full bg-[#778c64] px-2.5 py-1 text-[#fcfaf7]" : "rounded-full border border-[#778c64]/20 px-2.5 py-1"}>Буду</span>
                    <span className={i === 1 ? "rounded-full bg-[#ddaeb4] px-2.5 py-1 text-[#4f2f35]" : "rounded-full border border-[#778c64]/20 px-2.5 py-1"}>Не зможу</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
          <span className="mt-5 inline-flex items-center gap-1.5 text-[0.65rem] text-[#8a8b80]">
            <Link2 className="size-3" />
            venio.app/invite/…
          </span>
        </div>
      </div>
    </div>
  );
}
