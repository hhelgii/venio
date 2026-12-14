import Link from "next/link";
import { CalendarHeart, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export function NoEvent({ text = "Створіть подію, щоб почати планування." }: { text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-16 text-center">
      <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
        <CalendarHeart className="size-6" />
      </div>
      <h2 className="text-lg font-medium">У вас ще немає подій</h2>
      <p className="mt-1 max-w-md text-sm text-muted-foreground">{text}</p>
      <Button asChild className="mt-6 h-11 sm:h-9">
        <Link href="/dashboard/events/new">
          <Plus />
          Створити подію
        </Link>
      </Button>
    </div>
  );
}
