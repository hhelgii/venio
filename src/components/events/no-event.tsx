import Link from "next/link";
import { CalendarHeart, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export function NoEvent({ text = "Створіть подію, щоб почати планування." }: { text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#d5ccb9] bg-elevated px-6 py-16 text-center">
      <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-blush/55 text-[#784950]">
        <CalendarHeart className="size-6" strokeWidth={1.5} />
      </div>
      <h2 className="font-serif text-2xl font-semibold text-ink">У вас ще немає подій</h2>
      <p className="mt-1 max-w-md text-sm text-ink-muted">{text}</p>
      <Button asChild className="mt-6 h-11 px-5 sm:h-10">
        <Link href="/dashboard/events/new">
          <Plus />
          Створити подію
        </Link>
      </Button>
    </div>
  );
}
