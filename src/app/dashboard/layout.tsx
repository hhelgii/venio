import { Suspense } from "react";
import { EventSwitcher } from "@/components/events/event-switcher";
import { Logo } from "@/components/logo";
import { MobileNav } from "@/components/layout/mobile-nav";
import { NavLinks } from "@/components/layout/nav-links";
import { UserMenu } from "@/components/layout/user-menu";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { getActiveEvent, getUserEvents } from "@/lib/active-event";
import { requireUser } from "@/lib/session";

// Оболонка (сайдбар, шапка) рендериться статично; усе, що читає сесію,
// стрімиться всередині <Suspense> (вимога Cache Components у Next.js 16).
export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <div className="flex min-h-dvh">
      {/* Сайдбар — лише на md+ */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r bg-sidebar md:flex">
        <div className="flex h-16 items-center px-6">
          <Logo href="/dashboard" />
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-2">
          <NavLinks />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b bg-background/90 px-3 backdrop-blur supports-[backdrop-filter]:bg-background/70 sm:px-6">
          <MobileNav />
          <Logo href="/dashboard" className="hidden text-xl sm:block md:hidden" />
          <Suspense fallback={<Skeleton className="h-9 w-40" />}>
            <HeaderEventSwitcher />
          </Suspense>
          <div className="ml-auto flex items-center gap-2">
            <Suspense fallback={<Skeleton className="size-8 rounded-full" />}>
              <HeaderUser />
            </Suspense>
          </div>
        </header>
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-6xl">
            <Suspense fallback={<PageSkeleton />}>
              <RequireAuth>{children}</RequireAuth>
            </Suspense>
          </div>
        </main>
      </div>
    </div>
  );
}

async function HeaderEventSwitcher() {
  const user = await requireUser();
  const [events, active] = await Promise.all([getUserEvents(user.id), getActiveEvent()]);
  return <EventSwitcher events={events} activeId={active?.event.id} />;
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

