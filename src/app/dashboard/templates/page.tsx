import type { Metadata } from "next";
import { Palette } from "lucide-react";
import { NoEvent } from "@/components/events/no-event";
import { ComingSoon } from "@/components/layout/coming-soon";
import { PageHeader } from "@/components/layout/page-header";
import { getActiveEvent } from "@/lib/active-event";

export const metadata: Metadata = { title: "Шаблони" };

export default async function TemplatesPage() {
  const active = await getActiveEvent();
  return (
    <>
      <PageHeader title="Шаблони" description="Оформлення онлайн-запрошення для ваших гостей." />
      {active ? <ComingSoon icon={Palette} title="Шаблони запрошень" text="Перший адаптивний шаблон запрошення — у розробці." /> : <NoEvent />}
    </>
  );
}
