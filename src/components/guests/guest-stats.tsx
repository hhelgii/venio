"use client";

import { useGuests } from "./guests-context";

export function GuestStats() {
  const { guests } = useGuests();
  const attending = guests.filter((g) => g.attendance !== "DECLINED");

  const stats = [
    { label: "Усього", value: guests.length },
    { label: "Будуть", value: guests.filter((g) => g.attendance === "CONFIRMED").length, tone: "text-emerald-700 dark:text-emerald-400" },
    { label: "Не будуть", value: guests.filter((g) => g.attendance === "DECLINED").length, tone: "text-rose-700 dark:text-rose-400" },
    { label: "Очікуємо", value: guests.filter((g) => g.attendance === "PENDING").length },
    { label: "Готель", value: attending.filter((g) => g.needsHotel).length },
    { label: "Трансфер", value: attending.filter((g) => g.needsTransport).length },
  ];

  return (
    <dl className="grid grid-cols-3 gap-2 sm:grid-cols-6">
      {stats.map((stat) => (
        <div key={stat.label} className="rounded-lg border bg-card px-3 py-2">
          <dt className="truncate text-xs text-muted-foreground">{stat.label}</dt>
          <dd className={`text-xl font-semibold tabular-nums ${stat.tone ?? ""}`}>{stat.value}</dd>
        </div>
      ))}
    </dl>
  );
}
