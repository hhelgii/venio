"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import { ListPlus, Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { addGuest, addGuestsBulk } from "@/server/actions/guests";
import { useGuests } from "./guests-context";

const control = "h-11 text-base sm:h-9 sm:text-sm";

/** Швидке додавання одного гостя; фокус повертається в поле імені для серії додавань. */
export function AddGuestForm() {
  const { eventId } = useGuests();
  const [pending, startTransition] = useTransition();
  const [gender, setGender] = useState("UNSPECIFIED");
  const firstNameRef = useRef<HTMLInputElement>(null);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const firstName = String(data.get("firstName") ?? "").trim();
    if (!firstName) {
      firstNameRef.current?.focus();
      return;
    }
    startTransition(async () => {
      const result = await addGuest(eventId, {
        firstName,
        lastName: String(data.get("lastName") ?? ""),
        gender,
      });
      if (result.ok) {
        toast.success(result.message);
        form.reset();
        setGender("UNSPECIFIED");
        firstNameRef.current?.focus();
      } else {
        toast.error(result.error);
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-3 rounded-xl border bg-card p-4 sm:grid-cols-[1fr_1fr_160px_auto] sm:items-end">
      <div className="grid gap-1.5">
        <Label htmlFor="new-firstName">Ім&apos;я</Label>
        <Input ref={firstNameRef} id="new-firstName" name="firstName" placeholder="Олена" maxLength={80} autoComplete="off" className={control} />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="new-lastName">Прізвище</Label>
        <Input id="new-lastName" name="lastName" placeholder="Коваленко" maxLength={80} autoComplete="off" className={control} />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="new-gender">Звертання</Label>
        <Select value={gender} onValueChange={setGender}>
          <SelectTrigger id="new-gender" className={`${control} w-full`}>
            <SelectValue>{{ FEMALE: "Дорога", MALE: "Дорогий", UNSPECIFIED: "Не вказано" }[gender]}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="FEMALE">Дорога</SelectItem>
            <SelectItem value="MALE">Дорогий</SelectItem>
            <SelectItem value="UNSPECIFIED">Не вказано</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <Button type="submit" disabled={pending} className="h-11 sm:h-9">
        {pending ? <Loader2 className="animate-spin" /> : <Plus />}
        Додати
      </Button>
    </form>
  );
}

export function BulkAddDialog() {
  const { eventId } = useGuests();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [pending, startTransition] = useTransition();
  const count = text.split(/\r?\n/).filter((l) => l.trim()).length;

  function submit() {
    startTransition(async () => {
      const result = await addGuestsBulk(eventId, text);
      if (result.ok) {
        toast.success(result.message);
        setText("");
        setOpen(false);
      } else {
        toast.error(result.error);
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="h-11 sm:h-9">
          <ListPlus />
          Додати списком
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Додати гостей списком</DialogTitle>
          <DialogDescription>
            Один гість на рядок: «Ім&apos;я Прізвище». Кличний відмінок заповниться автоматично — перевірте його в таблиці.
          </DialogDescription>
        </DialogHeader>
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={8}
          placeholder={"Олена Коваленко\nТарас Шевчук\nМарта"}
          className="text-base sm:text-sm"
          aria-label="Список гостей"
        />
        <DialogFooter>
          <Button onClick={submit} disabled={pending || count === 0} className="h-11 w-full sm:h-9 sm:w-auto">
            {pending ? <Loader2 className="animate-spin" /> : null}
            Додати {count > 0 ? `(${count})` : ""}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
