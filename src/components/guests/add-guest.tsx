"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import { ListPlus, Loader2, Plus } from "lucide-react";
import { toast } from "@/lib/toast";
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
import { suggestVocative, type GreetingGender } from "@/lib/greeting";
import { FORMALITY_LABELS, GENDER_LABELS } from "@/lib/guests";
import { addGuest, addGuestsBulk } from "@/server/actions/guests";
import { useGuests } from "./guests-context";

const control = "h-11 text-base sm:h-9 sm:text-sm";

/** Вибір статі без значення за замовчуванням — організатор обирає явно (від статі залежить звертання). */
function GenderPicker({
  id,
  value,
  onChange,
  invalid,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger id={id} aria-invalid={invalid || undefined} className={`${control} w-full`}>
        <SelectValue placeholder="Оберіть">{GENDER_LABELS[value as keyof typeof GENDER_LABELS]}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {Object.entries(GENDER_LABELS).map(([key, label]) => (
          <SelectItem key={key} value={key}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** Швидке додавання одного гостя; фокус повертається в поле імені для серії додавань. */
export function AddGuestForm() {
  const { eventId } = useGuests();
  const [pending, startTransition] = useTransition();
  const [gender, setGender] = useState("");
  const [genderMissing, setGenderMissing] = useState(false);
  const [formality, setFormality] = useState("VY");
  // Ім'я відстежуємо лише для підказки: автоматичний кличний відмінок як placeholder
  const [firstNameDraft, setFirstNameDraft] = useState("");
  const firstNameRef = useRef<HTMLInputElement>(null);
  const vocativeHint = firstNameDraft.trim()
    ? `${suggestVocative(firstNameDraft, (gender || undefined) as GreetingGender | undefined)} · авто`
    : "Олено (необов'язково)";

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const firstName = String(data.get("firstName") ?? "").trim();
    if (!firstName) {
      firstNameRef.current?.focus();
      return;
    }
    if (!gender) {
      setGenderMissing(true);
      toast.error("Оберіть стать гостя");
      return;
    }
    startTransition(async () => {
      const result = await addGuest(eventId, {
        firstName,
        lastName: String(data.get("lastName") ?? ""),
        vocativeName: String(data.get("vocativeName") ?? ""),
        gender,
        formality,
      });
      if (result.ok) {
        toast.success(result.message);
        form.reset();
        setGender("");
        setFirstNameDraft("");
        setFormality("VY");
        firstNameRef.current?.focus();
      } else {
        toast.error(result.error);
      }
    });
  }

  return (
    <form
      onSubmit={onSubmit}
      className="grid grid-cols-2 gap-3 rounded-xl border bg-card p-4 lg:grid-cols-[1fr_1fr_1fr_130px_120px_auto] lg:items-end"
    >
      <div className="col-span-2 grid gap-1.5 sm:col-span-1">
        <Label htmlFor="new-firstName">Ім&apos;я</Label>
        <Input
          ref={firstNameRef}
          id="new-firstName"
          name="firstName"
          placeholder="Олена"
          maxLength={80}
          autoComplete="off"
          onChange={(e) => setFirstNameDraft(e.target.value)}
          className={control}
        />
      </div>
      <div className="col-span-2 grid gap-1.5 sm:col-span-1">
        <Label htmlFor="new-lastName">Прізвище</Label>
        <Input id="new-lastName" name="lastName" placeholder="Коваленко" maxLength={80} autoComplete="off" className={control} />
      </div>
      <div className="col-span-2 grid gap-1.5 lg:col-span-1">
        <Label htmlFor="new-vocativeName">Кличний відмінок</Label>
        <Input
          id="new-vocativeName"
          name="vocativeName"
          placeholder={vocativeHint}
          aria-describedby="new-vocativeName-hint"
          maxLength={80}
          autoComplete="off"
          className={control}
        />
        <span id="new-vocativeName-hint" className="sr-only">
          Необов&apos;язково. Якщо залишити порожнім, у привітанні буде автоматична форма.
        </span>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="new-gender">Стать</Label>
        <GenderPicker
          id="new-gender"
          value={gender}
          invalid={genderMissing}
          onChange={(v) => {
            setGender(v);
            setGenderMissing(false);
          }}
        />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="new-formality">Звертання</Label>
        <Select value={formality} onValueChange={setFormality}>
          <SelectTrigger id="new-formality" className={`${control} w-full`}>
            <SelectValue>{FORMALITY_LABELS[formality as keyof typeof FORMALITY_LABELS]}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {Object.entries(FORMALITY_LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Button type="submit" disabled={pending} className="col-span-2 h-11 sm:h-9 lg:col-span-1">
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
  const [gender, setGender] = useState("");
  const [pending, startTransition] = useTransition();
  const count = text.split(/\r?\n/).filter((l) => l.trim()).length;

  function submit() {
    startTransition(async () => {
      const result = await addGuestsBulk(eventId, text, gender);
      if (result.ok) {
        toast.success(result.message);
        setText("");
        setGender("");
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
            Один гість на рядок: «Ім&apos;я Прізвище». Стать обирається для всього списку — за потреби змініть її окремим гостям у таблиці. Кличний відмінок підставиться автоматично — за потреби впишіть свій у таблиці.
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
        <div className="grid gap-1.5 sm:max-w-48">
          <Label htmlFor="bulk-gender">Стать гостів у списку</Label>
          <GenderPicker id="bulk-gender" value={gender} onChange={setGender} />
        </div>
        <DialogFooter>
          <Button onClick={submit} disabled={pending || count === 0 || !gender} className="h-11 w-full sm:h-9 sm:w-auto">
            {pending ? <Loader2 className="animate-spin" /> : null}
            Додати {count > 0 ? `(${count})` : ""}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
