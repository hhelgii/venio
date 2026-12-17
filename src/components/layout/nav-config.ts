import { CalendarHeart, Palette, type LucideIcon } from "lucide-react";

export type NavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
};

/** Лише два розділи; гості й налаштування живуть усередині сторінки конкретної події. */
export const dashboardNav: NavItem[] = [
  { title: "Події", href: "/dashboard/events", icon: CalendarHeart },
  { title: "Шаблони", href: "/dashboard/templates", icon: Palette },
];

/** «Події» активні і на списку, і на /dashboard/events/new, /dashboard/events/[eventId]/… */
export function isNavActive(href: string, pathname: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}
