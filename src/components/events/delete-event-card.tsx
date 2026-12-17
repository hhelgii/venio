"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/lib/toast";
import { deleteEvent } from "@/server/actions/events";

/** Небезпечна зона налаштувань: незворотне видалення події з підтвердженням назвою. */
export function DeleteEventCard({ eventId, eventTitle }: { eventId: string; eventTitle: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const matches = typed.trim() === eventTitle.trim();

  function onOpenChange(next: boolean) {
    if (pending) return;
    setOpen(next);
    if (!next) {
      setTyped("");
      setError(null);
    }
  }

  function confirm() {
    if (!matches) return;
    startTransition(async () => {
      const result = await deleteEvent(eventId, typed);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setOpen(false);
      toast.success(`Подію «${eventTitle}» видалено`);
      router.replace("/dashboard/events");
      router.refresh();
    });
  }

  return (
    <section
      aria-labelledby="delete-event-title"
      className="grid gap-4 rounded-2xl border border-rose bg-canvas p-5 sm:flex sm:items-center sm:justify-between sm:p-6"
    >
      <div className="min-w-0">
        <p className="eyebrow text-[#784950]">Небезпечна зона</p>
        <h2 id="delete-event-title" className="mt-1 text-xl font-semibold text-ink">
          Видалення події
        </h2>
        <p className="mt-1 max-w-xl text-sm text-ink-muted">
          Подію буде видалено разом з усіма гостями, запрошеннями та відповідями. Цю дію неможливо скасувати.
        </p>
      </div>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogTrigger asChild>
          <Button variant="secondary" className="h-11 shrink-0 px-4 sm:h-10">
            <Trash2 />
            Видалити подію
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Видалити подію «{eventTitle}»?</DialogTitle>
            <DialogDescription>
              Буде незворотно видалено саму подію, усіх гостей, групи запрошень і посилання на них, RSVP-відповіді, а
              також співорганізаторів і надіслані їм запрошення.
            </DialogDescription>
          </DialogHeader>
          <form
            className="grid gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              confirm();
            }}
          >
            <Label htmlFor="delete-event-confirm" className="block text-sm leading-relaxed font-normal text-ink-muted">
              Щоб підтвердити, введіть назву події: <span className="font-semibold break-words text-ink">{eventTitle}</span>
            </Label>
            <Input
              id="delete-event-confirm"
              value={typed}
              onChange={(e) => {
                setTyped(e.target.value);
                setError(null);
              }}
              autoComplete="off"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "delete-event-error" : undefined}
              className="h-11"
            />
            {error ? (
              <p id="delete-event-error" role="alert" className="text-sm text-destructive">
                {error}
              </p>
            ) : null}
            <DialogFooter className="mt-3">
              <DialogClose asChild>
                <Button type="button" variant="outline" className="h-11 sm:h-10" disabled={pending}>
                  Скасувати
                </Button>
              </DialogClose>
              <Button type="submit" variant="secondary" className="h-11 sm:h-10" disabled={!matches || pending}>
                {pending ? <Loader2 className="animate-spin" /> : <Trash2 />}
                Видалити назавжди
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
