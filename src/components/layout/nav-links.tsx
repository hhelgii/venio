"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { signOutAction } from "@/server/actions/auth";
import { dashboardNav, isNavActive } from "./nav-config";

/**
 * Вузький сайдбар (desktop): іконка + крихітний підпис. Активна вкладка — зелена,
 * «врізається» в контент завдяки увігнутим кутам `.sidebar-item-active` (globals.css).
 */
export function SidebarNav() {
  const pathname = usePathname();
  return (
    <nav className="grid gap-5" aria-label="Навігація дашборду">
      {dashboardNav
        .filter((item) => !item.service)
        .map(({ title, href, icon: Icon }) => {
          const active = isNavActive(href, pathname);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "ml-2.5 flex flex-col items-center gap-1.5 rounded-l-2xl px-1 py-3 text-[10px] font-medium tracking-[0.08em] uppercase transition-colors outline-none focus-visible:ring-2 focus-visible:ring-sage-light/60",
                active ? "sidebar-item-active" : "text-ink-muted hover:bg-sage-light/20 hover:text-sage-deep",
              )}
            >
              <Icon className="size-5" strokeWidth={1.5} />
              {title}
            </Link>
          );
        })}
    </nav>
  );
}

const roundButton =
  "flex size-9 items-center justify-center rounded-full border border-hairline bg-sage-light/15 text-sage-deep transition-colors outline-none hover:bg-blush/40 focus-visible:ring-2 focus-visible:ring-sage-light/60";

/** Круглі сервісні кнопки внизу сайдбара: налаштування події та вихід. */
export function SidebarService() {
  const pathname = usePathname();
  return (
    <div className="flex flex-col items-center gap-3">
      {dashboardNav
        .filter((item) => item.service)
        .map(({ title, href, icon: Icon }) => {
          const active = isNavActive(href, pathname);
          return (
            <Link
              key={href}
              href={href}
              title={title}
              aria-label={title}
              aria-current={active ? "page" : undefined}
              className={cn(roundButton, active && "border-sage bg-sage text-on-accent hover:bg-sage/90")}
            >
              <Icon className="size-4" strokeWidth={1.5} />
            </Link>
          );
        })}
      <form action={signOutAction}>
        <button type="submit" title="Вийти" aria-label="Вийти" className={roundButton}>
          <LogOut className="size-4" strokeWidth={1.5} />
        </button>
      </form>
    </div>
  );
}

/** Нижня панель вкладок (mobile): усі розділи, активний — зелена «пігулка». */
export function MobileTabBar() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Навігація дашборду"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-hairline bg-canvas/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <ul className="mx-auto grid h-16 max-w-md grid-cols-4 items-center gap-1 px-2">
        {dashboardNav.map(({ title, href, icon: Icon }) => {
          const active = isNavActive(href, pathname);
          return (
            <li key={href} className="min-w-0">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center gap-0.5 rounded-2xl px-0.5 py-1.5 text-[10px] font-medium tracking-tight transition-colors",
                  active ? "bg-sage text-on-accent" : "text-ink-muted hover:bg-sage-light/20 hover:text-sage-deep",
                )}
              >
                <Icon className="size-5" strokeWidth={1.5} />
                <span className="max-w-full truncate">{title}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
