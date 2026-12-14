import type { Metadata } from "next";
import { Settings } from "lucide-react";
import { ComingSoon } from "@/components/layout/coming-soon";
import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = { title: "Налаштування" };

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Налаштування" description="Деталі події та співорганізатори." />
      <ComingSoon icon={Settings} title="Налаштування події" text="Редагування події та запрошення співорганізаторів — у розробці." />
    </>
  );
}
