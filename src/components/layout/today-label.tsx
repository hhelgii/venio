"use client";

import { useSyncExternalStore } from "react";
import { format } from "date-fns";
import { uk } from "date-fns/locale";

const subscribe = () => () => {};

/**
 * Поточна дата в шапці («ЧЕТВЕР, 17 ГРУДНЯ»). Рендериться лише на клієнті —
 * статична оболонка дашборду не залежить від часу запиту.
 */
export function TodayLabel({ className }: { className?: string }) {
  const label = useSyncExternalStore(
    subscribe,
    () => format(new Date(), "EEEE, d MMMM", { locale: uk }),
    () => "",
  );
  return (
    <p className={className} suppressHydrationWarning>
      {label}
    </p>
  );
}
