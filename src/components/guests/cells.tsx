"use client";

import { useState, type KeyboardEvent } from "react";
import { Copy, ExternalLink, Link2Off, MoreHorizontal, Settings2 } from "lucide-react";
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { suggestVocative } from "@/lib/greeting";
import {
  ATTENDANCE_LABELS,
  FORMALITY_LABELS,
  GENDER_LABELS,
  type EditableGuestField,
  type GuestRow,
} from "@/lib/guests";
import { getInvitationStatus, INVITATION_STATUS_LABELS, type InvitationStatus } from "@/lib/invitations";
import { cn } from "@/lib/utils";
import { invitationUrl, useGuests } from "./guests-context";
import { InvitationSettingsDialog } from "./invitation-settings";

/** Мобільні елементи вищі (touch-friendly), у таблиці на desktop — компактні. */
const control = "h-10 md:h-8";

// ───────────── Текст ─────────────

export function EditableText({
  guest,
  field,
  placeholder = "—",
  label,
  className,
  multiline = false,
}: {
  guest: GuestRow;
  field: Extract<EditableGuestField, "firstName" | "lastName" | "vocativeName" | "comment">;
  placeholder?: string;
  label: string;
  className?: string;
  multiline?: boolean;
}) {
  const { updateField } = useGuests();
  const value = guest[field] ?? "";
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  function start() {
    setDraft(value);
    setEditing(true);
  }

  function commit() {
    setEditing(false);
    const next = draft.trim();
    if (next === value) return;
    if (field === "firstName" && !next) return; // ім'я обов'язкове — повертаємо старе
    updateField(guest.id, field, next);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") event.currentTarget.blur();
    if (event.key === "Escape") {
      setDraft(value);
      setEditing(false);
    }
  }

  if (editing) {
    return (
      <Input
        autoFocus
        aria-label={label}
        value={draft}
        maxLength={field === "comment" ? 1000 : 80}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={onKeyDown}
        className={cn(control, "min-w-0 px-2 text-base md:text-sm", className)}
      />
    );
  }

  return (
    <button
      type="button"
      onClick={start}
      aria-label={`${label}: ${value || "не вказано"}. Натисніть, щоб змінити`}
      className={cn(
        control,
        "flex w-full min-w-0 items-center rounded-md px-2 text-left text-sm transition-colors hover:bg-surface focus-visible:ring-2 focus-visible:ring-sage-light/60 focus-visible:outline-none",
        !value && "text-muted-foreground",
        className,
      )}
    >
      <span className={cn(multiline ? "line-clamp-2" : "truncate")}>{value || placeholder}</span>
    </button>
  );
}

/**
 * Кличний відмінок — лише те, що ввів організатор. Якщо порожньо, сіра підказка
 * показує, що підставиться в привітання автоматично (у БД вона не записується).
 */
export function VocativeCell({ guest, className }: { guest: GuestRow; className?: string }) {
  const suggestion = suggestVocative(guest.firstName, guest.gender);
  return (
    <EditableText
      guest={guest}
      field="vocativeName"
      label="Кличний відмінок"
      placeholder={`${suggestion} · авто`}
      className={className}
    />
  );
}

// ───────────── Списки ─────────────

/** Статуси відповіді — мʼякі пастельні «пігулки» */
const attendanceStyles: Record<GuestRow["attendance"], string> = {
  PENDING: "bg-surface text-ink-muted",
  CONFIRMED: "bg-sage-light/35 text-[#3d4c32]",
  DECLINED: "bg-blush/65 text-[#784950]",
};
const attendanceText: Record<GuestRow["attendance"], string> = {
  PENDING: "text-ink-muted",
  CONFIRMED: "text-[#3d4c32]",
  DECLINED: "text-[#784950]",
};

export function AttendanceSelect({ guest, className }: { guest: GuestRow; className?: string }) {
  const { updateField } = useGuests();
  return (
    <Select value={guest.attendance} onValueChange={(v) => updateField(guest.id, "attendance", v)}>
      <SelectTrigger
        aria-label="Статус присутності"
        className={cn(control, "w-full rounded-full border-transparent font-medium", attendanceStyles[guest.attendance], className)}
      >
        {/* Явний підпис: значення видно одразу з SSR, ще до гідрації Radix */}
        <SelectValue>{ATTENDANCE_LABELS[guest.attendance]}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {(Object.keys(ATTENDANCE_LABELS) as GuestRow["attendance"][]).map((key) => (
          <SelectItem key={key} value={key} className={attendanceText[key]}>
            {ATTENDANCE_LABELS[key]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function GenderSelect({ guest, className }: { guest: GuestRow; className?: string }) {
  const { updateField } = useGuests();
  return (
    <Select value={guest.gender} onValueChange={(v) => updateField(guest.id, "gender", v)}>
      <SelectTrigger aria-label="Стать" className={cn(control, "w-full", className)}>
        <SelectValue>{GENDER_LABELS[guest.gender]}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {(Object.keys(GENDER_LABELS) as GuestRow["gender"][]).map((key) => (
          <SelectItem key={key} value={key}>
            {GENDER_LABELS[key]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function FormalitySelect({ guest, className }: { guest: GuestRow; className?: string }) {
  const { updateField } = useGuests();
  return (
    <Select value={guest.formality} onValueChange={(v) => updateField(guest.id, "formality", v)}>
      <SelectTrigger aria-label="Форма звертання (ти / Ви)" className={cn(control, "w-full", className)}>
        <SelectValue>{FORMALITY_LABELS[guest.formality]}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {(Object.keys(FORMALITY_LABELS) as GuestRow["formality"][]).map((key) => (
          <SelectItem key={key} value={key}>
            {FORMALITY_LABELS[key]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

const triToValue = (v: boolean | null) => (v === null ? "unknown" : v ? "yes" : "no");
const valueToTri = (v: string) => (v === "unknown" ? null : v === "yes");
const TRI_LABELS = { unknown: "—", yes: "Так", no: "Ні" } as const;

export function TriStateSelect({
  guest,
  field,
  label,
  className,
}: {
  guest: GuestRow;
  field: "needsHotel" | "needsTransport";
  label: string;
  className?: string;
}) {
  const { updateField } = useGuests();
  const value = guest[field];
  return (
    <Select value={triToValue(value)} onValueChange={(v) => updateField(guest.id, field, valueToTri(v))}>
      <SelectTrigger
        aria-label={label}
        className={cn(control, "w-full", value === true && "font-medium text-primary", className)}
      >
        <SelectValue>{TRI_LABELS[triToValue(value)]}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="unknown">—</SelectItem>
        <SelectItem value="yes">Так</SelectItem>
        <SelectItem value="no">Ні</SelectItem>
      </SelectContent>
    </Select>
  );
}

// ───────────── Запрошення ─────────────

const statusBadge: Record<InvitationStatus, string> = {
  NONE: "border-dashed border-[#d5ccb9]! text-ink-muted",
  CREATED: "bg-surface text-ink-muted",
  VIEWED: "bg-blush/55 text-[#784950]",
  RESPONDED: "bg-sage-light/35 text-[#3d4c32]",
};

export function InvitationStatusBadge({ status }: { status: InvitationStatus }) {
  return (
    <Badge variant="outline" className={cn("shrink-0 border-transparent", statusBadge[status])}>
      {INVITATION_STATUS_LABELS[status]}
    </Badge>
  );
}

export function InvitationCell({ guest }: { guest: GuestRow }) {
  const { copyInvitationLink, dissolve, greetings, guests } = useGuests();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const status = getInvitationStatus(guest.group);
  const group = guest.group;
  const greeting = group ? greetings.get(group.id) : undefined;

  if (!group) return <InvitationStatusBadge status={status} />;

  return (
    <div className="flex min-w-0 items-center gap-1">
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="min-w-0">
            <InvitationStatusBadge status={status} />
          </span>
        </TooltipTrigger>
        {greeting ? <TooltipContent>{greeting}</TooltipContent> : null}
      </Tooltip>
      <Button
        variant="ghost"
        size="icon"
        className="size-10 shrink-0 md:size-8"
        onClick={() => copyInvitationLink(group.slug)}
        aria-label="Скопіювати посилання на запрошення"
        title="Скопіювати посилання"
      >
        <Copy />
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="size-10 shrink-0 md:size-8" aria-label="Дії із запрошенням">
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => window.open(invitationUrl(group.slug), "_blank", "noopener")}>
            <ExternalLink />
            Відкрити запрошення
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => copyInvitationLink(group.slug)}>
            <Copy />
            Скопіювати посилання
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setSettingsOpen(true)}>
            <Settings2 />
            Звертання і термін
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onSelect={() => setConfirmOpen(true)}>
            <Link2Off />
            Розформувати запрошення
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <InvitationSettingsDialog
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        group={group}
        members={guests.filter((g) => g.group?.id === group.id)}
      />
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Розформувати запрошення?</AlertDialogTitle>
            <AlertDialogDescription>
              Посилання перестане працювати. Гості залишаться в списку зі статусом «Не створено»,
              їхні відповіді збережуться.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Скасувати</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => dissolve(group.id)}>
              Розформувати
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
