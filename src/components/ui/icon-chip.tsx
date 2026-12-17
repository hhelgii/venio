import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** Пастельні підкладки для іконок — чергуються, щоб список не був одноманітним. */
export const chipTones = {
  sage: "bg-sage-light/30 text-sage-deep",
  blush: "bg-blush/55 text-[#784950]",
  green: "bg-sage/15 text-olive",
  rose: "bg-rose/35 text-[#784950]",
} as const;

export type ChipTone = keyof typeof chipTones;
export const chipToneCycle: ChipTone[] = ["sage", "blush", "green", "rose"];

export function IconChip({
  icon: Icon,
  tone = "sage",
  className,
}: {
  icon: LucideIcon;
  tone?: ChipTone;
  className?: string;
}) {
  return (
    <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-full", chipTones[tone], className)}>
      <Icon className="size-4" strokeWidth={1.5} />
    </span>
  );
}
