import type { Metadata } from "next";
import { Users } from "lucide-react";
import { NoEvent } from "@/components/events/no-event";
import { ComingSoon } from "@/components/layout/coming-soon";
import { PageHeader } from "@/components/layout/page-header";
import { getActiveEvent } from "@/lib/active-event";

export const metadata: Metadata = { title: "Гості" };

export default async function GuestsPage() {
  const active = await getActiveEvent();
  return (
    <>
      <PageHeader title="Гості" description="Список гостей, відповіді та персональні запрошення." />
      {active ? <ComingSoon icon={Users} title="Таблиця гостей" text="Редагована таблиця гостей і генератор запрошень — у розробці." /> : <NoEvent />}
    </>
  );
}
