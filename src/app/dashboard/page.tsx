import type { Metadata } from "next";
import { CalendarHeart } from "lucide-react";
import { ComingSoon } from "@/components/layout/coming-soon";
import { PageHeader } from "@/components/layout/page-header";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Огляд" };

export default async function DashboardPage() {
  const user = await requireUser();
  const name = user.name?.split(" ")[0];

  return (
    <>
      <PageHeader
        title={name ? `Вітаємо, ${name}!` : "Вітаємо у Venio!"}
        description="Тут з'явиться огляд вашої події та статистика відповідей гостей."
      />
      <ComingSoon
        icon={CalendarHeart}
        title="Створіть свою першу подію"
        text="Створення події та запрошення співорганізатора з'являться на наступному етапі."
      />
    </>
  );
}
