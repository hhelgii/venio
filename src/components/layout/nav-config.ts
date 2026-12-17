import { LayoutDashboard, Palette, Settings, Users, type LucideIcon } from "lucide-react";

export type NavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  /** Сервісний пункт: на desktop — кругла кнопка внизу сайдбара, а не вкладка */
  service?: boolean;
};

export const dashboardNav: NavItem[] = [
  { title: "Огляд", href: "/dashboard", icon: LayoutDashboard },
  { title: "Гості", href: "/dashboard/guests", icon: Users },
  { title: "Шаблони", href: "/dashboard/templates", icon: Palette },
  { title: "Налаштування", href: "/dashboard/settings", icon: Settings, service: true },
];

export function isNavActive(href: string, pathname: string) {
  return href === "/dashboard" ? pathname === href : pathname.startsWith(href);
}
