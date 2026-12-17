import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Monogram } from "@/components/logo";
import { HeaderTitle } from "@/components/layout/header-title";
import { MobileTabBar, SidebarNav, SidebarService } from "@/components/layout/nav-links";
import { TodayLabel } from "@/components/layout/today-label";
import { UserMenu } from "@/components/layout/user-menu";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";

// Оболонка (сайдбар, шапка) рендериться статично; усе, що читає сесію,
// стрімиться всередині <Suspense> (вимога Cache Components у Next.js 16).
export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <div className="flex min-h-dvh bg-canvas">
      {/* Вузький молочний сайдбар — лише на md+. Без overflow-hidden: активна вкладка виступає за межу. */}
      <aside className="sticky top-0 z-20 hidden h-dvh w-[88px] shrink-0 flex-col border-r border-hairline bg-canvas py-6 md:flex">
        <Monogram className="mx-auto" />
        <div className="mt-10 flex-1">
          <SidebarNav />
        </div>
        <SidebarService />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-hairline bg-canvas/95 px-3 backdrop-blur sm:gap-3 sm:px-6 lg:px-8">
          <Monogram compact className="md:hidden" />
          <div className="min-w-0 flex-1">
            <Suspense fallback={<Skeleton className="h-6 w-40 max-w-full rounded-full" />}>
              <HeaderEventTitles />
            </Suspense>
          </div>
          <Button asChild className="h-10 shrink-0 px-3 min-[480px]:px-4">
            <Link href="/dashboard/events/new" aria-label="Нова подія">
              <Plus strokeWidth={1.75} />
              <span className="hidden min-[480px]:inline">Нова подія</span>
            </Link>
          </Button>
          <div className="flex shrink-0 items-center gap-3">
            <TodayLabel className="hidden text-[11px] font-medium tracking-[0.16em] text-ink-muted uppercase lg:block" />
            <Suspense fallback={<Skeleton className="size-10 rounded-full" />}>
              <HeaderUser />
            </Suspense>
          </div>
        </header>
        <main className="min-w-0 flex-1 px-4 pt-6 pb-28 sm:px-6 md:pb-10 lg:px-10 lg:pt-8">
          <div className="mx-auto w-full max-w-6xl">
            <Suspense fallback={<PageSkeleton />}>
              <RequireAuth>{children}</RequireAuth>
            </Suspense>
          </div>
        </main>
      </div>

      <MobileTabBar />
    </div>
  );
}

/** Назви подій користувача — щоб шапка показала назву події з URL (без cookie «активної» події). */
async function HeaderEventTitles() {
  const user = await requireUser();
  const events = await prisma.event.findMany({
    where: { members: { some: { userId: user.id } } },
    select: { id: true, title: true },
  });
  return <HeaderTitle events={events} />;
}

async function HeaderUser() {
  const user = await requireUser();
  return <UserMenu user={user} />;
}

/** Повна перевірка сесії в БД (proxy.ts перевіряє лише наявність cookie). */
async function RequireAuth({ children }: { children: React.ReactNode }) {
  await requireUser();
  return children;
}
