import { Suspense } from "react";
import type { Metadata } from "next";
import { EventForm } from "@/components/events/event-form";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { createEvent } from "@/server/actions/events";
import { DEFAULT_TEMPLATE, isTemplateKey, templateOptions } from "@/templates/registry";

export const metadata: Metadata = { title: "Нова подія" };

export default function NewEventPage({ searchParams }: PageProps<"/dashboard/events/new">) {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        eyebrow="Планування"
        title="Нова подія"
        description="Усі деталі можна змінити пізніше в налаштуваннях події."
      />
      <Card>
        <CardContent>
          {/* searchParams — дані URL: читаємо всередині Suspense, щоб оболонка сторінки відкривалась миттєво */}
          <Suspense fallback={<Skeleton className="h-[640px] w-full rounded-2xl" />}>
            <NewEventForm searchParams={searchParams} />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}

async function NewEventForm({ searchParams }: Pick<PageProps<"/dashboard/events/new">, "searchParams">) {
  // «Використати шаблон» на сторінці шаблонів веде сюди з ?template=<key>
  const requested = (await searchParams).template;
  const templateKey = typeof requested === "string" && isTemplateKey(requested) ? requested : DEFAULT_TEMPLATE;
  return (
    // key: при переході з іншим ?template= форма монтується заново з новим значенням
    <EventForm
      key={templateKey}
      action={createEvent}
      submitLabel="Створити подію"
      templates={templateOptions()}
      defaultValues={{ templateKey }}
    />
  );
}
