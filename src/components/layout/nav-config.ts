import { LayoutDashboard, Palette, Settings, Users, type LucideIcon } from "lucide-react";

export type NavItem = { title: string; href: string; icon: LucideIcon };

export const dashboardNav: NavItem[] = [
  { title: "Огляд", href: "/dashboard", icon: LayoutDashboard },
  { title: "Гості", href: "/dashboard/guests", icon: Users },
  { title: "Шаблони", href: "/dashboard/templates", icon: Palette },
  { title: "Налаштування", href: "/dashboard/settings", icon: Settings },
];
