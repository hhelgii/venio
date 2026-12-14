import type { Metadata } from "next";
import { Palette } from "lucide-react";
import { ComingSoon } from "@/components/layout/coming-soon";
import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = { title: "Шаблони" };

export default function TemplatesPage() {
  return (
    <>
      <PageHeader title="Шаблони" description="Оформлення онлайн-запрошення для ваших гостей." />
      <ComingSoon icon={Palette} title="Шаблони запрошень" text="Перший адаптивний шаблон запрошення — у розробці." />
    </>
  );
}
