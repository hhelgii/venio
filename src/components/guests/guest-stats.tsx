"use client";

import { useGuests } from "./guests-context";

export function GuestStats() {
  const { guests } = useGuests();
  const attending = guests.filter((g) => g.attendance !== "DECLINED");

  const stats: { label: string; value: number; tone?: string; dot?: string }[] = [
    { label: "Усього", value: guests.length },
    { label: "Будуть", value: guests.filter((g) => g.attendance === "CONFIRMED").length, tone: "text-[#3d4c32]", dot: "bg-sage-light" },
    { label: "Не будуть", value: guests.filter((g) => g.attendance === "DECLINED").length, tone: "text-[#784950]", dot: "bg-rose" },
    { label: "Очікуємо", value: guests.filter((g) => g.attendance === "PENDING").length },
    { label: "Готель", value: attending.filter((g) => g.needsHotel).length },
    { label: "Трансфер", value: attending.filter((g) => g.needsTransport).length },
  ];

  return (
    <dl className="grid grid-cols-3 gap-2 lg:grid-cols-6">
      {stats.map((stat) => (
        <div key={stat.label} className="min-w-0 rounded-2xl border border-hairline bg-transparent px-2.5 py-2.5 sm:px-4 sm:py-3">
          <dt className="flex min-w-0 items-center gap-1 text-[10px] font-medium tracking-[0.04em] whitespace-nowrap text-ink-muted uppercase sm:gap-1.5 sm:tracking-[0.12em]">
            {stat.dot ? <span className={`size-1.5 shrink-0 rounded-full ${stat.dot}`} aria-hidden /> : null}
            {stat.label}
          </dt>
          <dd className={`mt-1.5 text-2xl leading-none font-semibold tracking-tight lining-nums tabular-nums ${stat.tone ?? "text-ink"}`}>{stat.value}</dd>
        </div>
      ))}
    </dl>
  );
}
