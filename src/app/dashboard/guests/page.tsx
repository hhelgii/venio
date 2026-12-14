import type { Metadata } from "next";
import { Users } from "lucide-react";
import { ComingSoon } from "@/components/layout/coming-soon";
import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = { title: "Гості" };

export default function GuestsPage() {
  return (
    <>
      <PageHeader title="Гості" description="Список гостей, відповіді та персональні запрошення." />
      <ComingSoon icon={Users} title="Таблиця гостей" text="Редагована таблиця гостей і генератор запрошень — у розробці." />
    </>
  );
}
