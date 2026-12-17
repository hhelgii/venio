"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { suggestVocative } from "@/lib/greeting";
import { ATTENDANCE_LABELS, FORMALITY_LABELS, GENDER_LABELS, type GuestRow } from "@/lib/guests";
import { useGuests } from "./guests-context";

const control = "h-11 text-base sm:h-10";
/** Підписи «Готель», «Трансфер», «Коментар гостя» — окремим шрифтом (Inter), як у списку */
export const detailLabel = "font-ui text-[10px] font-medium tracking-[0.12em] text-ink-muted uppercase";

type Draft = {
  firstName: string;
  lastName: string;
  vocativeName: string;
  gender: GuestRow["gender"];
  formality: GuestRow["formality"];
  attendance: GuestRow["attendance"];
  needsHotel: boolean | null;
  needsTransport: boolean | null;
  comment: string;
};

function toDraft(guest: GuestRow): Draft {
  return {
    firstName: guest.firstName,
    lastName: guest.lastName ?? "",
    vocativeName: guest.vocativeName ?? "",
    gender: guest.gender,
    formality: guest.formality,
    attendance: guest.attendance,
    needsHotel: guest.needsHotel,
    needsTransport: guest.needsTransport,
    comment: guest.comment ?? "",
  };
}

/** Модальне вікно редагування гостя. Вміст монтується заново при кожному відкритті. */
export function GuestEditDialog({
  guest,
  open,
  onOpenChange,
  onDeleted,
}: {
  guest: GuestRow | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDeleted?: (id: string) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
        {guest ? (
          <EditForm key={guest.id} guest={guest} onClose={() => onOpenChange(false)} onDeleted={onDeleted} />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function EditForm({
  guest,
  onClose,
  onDeleted,
}: {
  guest: GuestRow;
  onClose: () => void;
  onDeleted?: (id: string) => void;
}) {
  const { saveGuest, removeGuests } = useGuests();
  const [draft, setDraft] = useState<Draft>(() => toDraft(guest));
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [nameError, setNameError] = useState(false);
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }));
  const autoVocative = draft.firstName.trim() ? suggestVocative(draft.firstName, draft.gender) : "";

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.firstName.trim()) {
      setNameError(true);
      return;
    }
    setSaving(true);
    const ok = await saveGuest(guest.id, draft);
    setSaving(false);
    if (ok) onClose();
  }

  async function onDelete() {
    const ok = await removeGuests([guest.id]);
    if (ok) {
      onDeleted?.(guest.id);
      onClose();
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5" noValidate>
      <DialogHeader>
        <DialogTitle>Редагувати гостя</DialogTitle>
        <DialogDescription>Зміни одразу зʼявляться в списку та статистиці.</DialogDescription>
      </DialogHeader>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <Label htmlFor="edit-firstName">Імʼя</Label>
          <Input
            id="edit-firstName"
            value={draft.firstName}
            maxLength={80}
            autoComplete="off"
            aria-invalid={nameError || undefined}
            aria-describedby={nameError ? "edit-firstName-error" : undefined}
            onChange={(e) => {
              set("firstName", e.target.value);
              setNameError(false);
            }}
            className={control}
          />
          {nameError ? (
            <p id="edit-firstName-error" className="text-sm text-destructive">
              Вкажіть імʼя
            </p>
          ) : null}
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="edit-lastName">Прізвище</Label>
          <Input
            id="edit-lastName"
            value={draft.lastName}
            maxLength={80}
            autoComplete="off"
            onChange={(e) => set("lastName", e.target.value)}
            className={control}
          />
        </div>
        <div className="grid gap-1.5 sm:col-span-2">
          <Label htmlFor="edit-vocativeName">Звертання у кличному відмінку</Label>
          <Input
            id="edit-vocativeName"
            value={draft.vocativeName}
            maxLength={80}
            autoComplete="off"
            placeholder={autoVocative ? `${autoVocative} · авто` : "Необовʼязково"}
            aria-describedby="edit-vocativeName-hint"
            onChange={(e) => set("vocativeName", e.target.value)}
            className={control}
          />
          <p id="edit-vocativeName-hint" className="text-xs text-ink-muted">
            Порожнє поле — у привітанні буде автоматична форма{autoVocative ? ` «${autoVocative}»` : ""}.
          </p>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="edit-gender">Стать</Label>
          <Select value={draft.gender} onValueChange={(v) => set("gender", v as Draft["gender"])}>
            <SelectTrigger id="edit-gender" className={`${control} w-full`}>
              <SelectValue>{GENDER_LABELS[draft.gender]}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(GENDER_LABELS) as Draft["gender"][]).map((key) => (
                <SelectItem key={key} value={key}>
                  {GENDER_LABELS[key]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="edit-formality">Форма звертання</Label>
          <Select value={draft.formality} onValueChange={(v) => set("formality", v as Draft["formality"])}>
            <SelectTrigger id="edit-formality" className={`${control} w-full`}>
              <SelectValue>{FORMALITY_LABELS[draft.formality]}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(FORMALITY_LABELS) as Draft["formality"][]).map((key) => (
                <SelectItem key={key} value={key}>
                  {FORMALITY_LABELS[key]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-1.5 sm:col-span-2">
          <Label htmlFor="edit-attendance">Присутність</Label>
          <Select value={draft.attendance} onValueChange={(v) => set("attendance", v as Draft["attendance"])}>
            <SelectTrigger id="edit-attendance" className={`${control} w-full`}>
              <SelectValue>{ATTENDANCE_LABELS[draft.attendance]}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(ATTENDANCE_LABELS) as Draft["attendance"][]).map((key) => (
                <SelectItem key={key} value={key}>
                  {ATTENDANCE_LABELS[key]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <NeedToggle label="Готель" value={draft.needsHotel} onChange={(v) => set("needsHotel", v)} />
        <NeedToggle label="Трансфер" value={draft.needsTransport} onChange={(v) => set("needsTransport", v)} />
      </div>

      <div className="grid gap-1.5">
        <label htmlFor="edit-comment" className={detailLabel}>
          Коментар гостя
        </label>
        <Textarea
          id="edit-comment"
          value={draft.comment}
          maxLength={1000}
          rows={3}
          onChange={(e) => set("comment", e.target.value)}
          className="text-base sm:text-sm"
        />
      </div>

      <DialogFooter className="items-stretch sm:items-center sm:justify-between">
        <Button
          type="button"
          variant="destructive"
          className="h-11 sm:h-10"
          onClick={() => setConfirmDelete(true)}
        >
          <Trash2 strokeWidth={1.5} />
          Видалити гостя
        </Button>
        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          <Button type="button" variant="outline" className="h-11 sm:h-10" onClick={onClose}>
            Скасувати
          </Button>
          <Button type="submit" disabled={saving} className="h-11 px-5 sm:h-10">
            {saving ? <Loader2 className="animate-spin" /> : null}
            Зберегти
          </Button>
        </div>
      </DialogFooter>

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Видалити {guest.firstName}?</AlertDialogTitle>
            <AlertDialogDescription>Гостя і його відповідь буде видалено назавжди.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Скасувати</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={onDelete}>
              Видалити
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </form>
  );
}

/**
 * Тогл «потрібно / не потрібно». Поки гість не відповідав (null), тогл вимкнений
 * з підписом «немає відповіді» — і значення лишається null, доки його не змінять.
 */
function NeedToggle({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean | null;
  onChange: (value: boolean) => void;
}) {
  const state = value === null ? "немає відповіді" : value ? "потрібен" : "не потрібен";
  return (
    <label className="flex min-h-14 cursor-pointer items-center justify-between gap-3 rounded-2xl border border-hairline bg-sage-light/10 px-4 py-2">
      <span className="grid gap-0.5">
        <span className={detailLabel}>{label}</span>
        <span className="text-sm text-ink">{state}</span>
      </span>
      <Switch checked={value === true} onCheckedChange={onChange} aria-label={label} />
    </label>
  );
}
