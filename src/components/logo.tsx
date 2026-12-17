import Link from "next/link";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={cn("font-serif text-2xl font-semibold tracking-tight text-ink", className)}>
      Venio<span className="text-sage">.</span>
    </Link>
  );
}

/** Монограма «V» з маленькою іскрою — для вузького сайдбара та мобільної шапки. */
export function Monogram({ className, href = "/dashboard/events", compact }: { className?: string; href?: string; compact?: boolean }) {
  return (
    <Link
      href={href}
      aria-label="Venio — на головну дашборду"
      className={cn("flex flex-col items-center text-sage-deep", compact && "flex-row gap-0.5", className)}
    >
      <span className={cn("font-serif leading-none font-semibold", compact ? "text-2xl" : "text-3xl")}>V</span>
      <Sparkles className={cn("text-sage", compact ? "size-3 self-start" : "mt-1 size-3.5")} strokeWidth={1.5} />
    </Link>
  );
}
