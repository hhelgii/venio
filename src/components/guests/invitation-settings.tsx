"use client";

import { useId, useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import { dateToLocalInput, formatEventDate } from "@/lib/dates";
import { updateInvitationSettings } from "@/server/actions/guests";
import { useGuests } from "./guests-context";

const control = "h-11 text-base sm:h-9 sm:text-sm";

export type InvitationSettingsDraft = {
  useCustom: boolean;
  customSalutation: string;
  /** Значення datetime-local у часовому поясі події; "" — дедлайн події */
  expiresAt: string;
};

export const emptyInvitationSettings: InvitationSettingsDraft = { useCustom: false, customSalutation: "", expiresAt: "" };

/** Що піде на сервер: без галочки власне звертання очищується. */
export function settingsPayload(draft: InvitationSettingsDraft) {
  return {
    customSalutation: draft.useCustom ? draft.customSalutation : "",
    expiresAt: draft.expiresAt,
  };
}

/**
 * Поля «Вказати власне звертання» + «Власний термін відповіді».
 * Спільні для створення запрошення та редагування наявного.
 */
export function InvitationSettingsFields({
  value,
  onChange,
  autoGreeting,
}: {
  value: InvitationSettingsDraft;
  onChange: (value: InvitationSettingsDraft) => void;
  /** Привітання, згенероване з кличних відмінків гостей */
  autoGreeting: string;
}) {
  const { event } = useGuests();
  const id = useId();
  const greeting = value.useCustom && value.customSalutation.trim() ? value.customSalutation.trim() : autoGreeting;
  const eventDeadline = event.rsvpDeadline ? formatEventDate(new Date(event.rsvpDeadline), event.timezone) : null;

  return (
    <div className="grid gap-4">
      <div className="grid gap-1.5">
        <span className="text-xs font-medium text-muted-foreground">Привітання в шапці запрошення</span>
        <p className="rounded-lg bg-muted px-3 py-2 font-serif text-lg leading-snug break-words">{greeting}</p>
      </div>

      <div className="grid gap-2">
        <label className="flex min-h-10 items-center gap-2 text-sm font-medium">
          <Checkbox
            checked={value.useCustom}
            onCheckedChange={(v) => onChange({ ...value, useCustom: v === true })}
          />
          Вказати власне звертання
        </label>
        {value.useCustom ? (
          <div className="grid gap-1.5">
            <Input
              id={`${id}-salutation`}
              autoFocus
              value={value.customSalutation}
              onChange={(e) => onChange({ ...value, customSalutation: e.target.value })}
              maxLength={120}
              placeholder="Дорога родино Коваленків!"
              aria-label="Власне звертання"
              className={control}
            />
            <p className="text-xs text-muted-foreground">
              Замінює перелік імен у шапці. У формі відповіді кожен гість однаково відповідає окремо.
            </p>
          </div>
        ) : null}
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor={`${id}-expires`}>Власний термін відповіді</Label>
        <div className="flex gap-2">
          <Input
            id={`${id}-expires`}
            type="datetime-local"
            value={value.expiresAt}
            onChange={(e) => onChange({ ...value, expiresAt: e.target.value })}
            className={control}
          />
          {value.expiresAt ? (
            <Button type="button" variant="ghost" className="h-11 shrink-0 sm:h-9" onClick={() => onChange({ ...value, expiresAt: "" })}>
              Скинути
            </Button>
          ) : null}
        </div>
        <p className="text-xs text-muted-foreground">
          {value.expiresAt
            ? "Після цієї дати гості зможуть лише переглядати запрошення."
            : eventDeadline
              ? `Не вказано — діє термін події: ${eventDeadline}.`
              : "Не вказано — запрошення діє без обмеження (термін події можна задати в налаштуваннях)."}
        </p>
      </div>
    </div>
  );
}

/** Редагування наявного запрошення: власне звертання і термін відповіді. */
export function InvitationSettingsDialog({
  open,
  onOpenChange,
  group,
  autoGreeting,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  group: { id: string; customSalutation: string | null; expiresAt: string | null };
  autoGreeting: string;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md">
        {/* Вміст монтується при кожному відкритті — поля заповнюються актуальними значеннями */}
        <SettingsForm group={group} autoGreeting={autoGreeting} onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function SettingsForm({
  group,
  autoGreeting,
  onDone,
}: {
  group: { id: string; customSalutation: string | null; expiresAt: string | null };
  autoGreeting: string;
  onDone: () => void;
}) {
  const { event } = useGuests();
  const [draft, setDraft] = useState<InvitationSettingsDraft>(() => ({
    useCustom: Boolean(group.customSalutation),
    customSalutation: group.customSalutation ?? "",
    expiresAt: group.expiresAt ? dateToLocalInput(new Date(group.expiresAt), event.timezone) : "",
  }));
  const [pending, startTransition] = useTransition();

  function save() {
    startTransition(async () => {
      const result = await updateInvitationSettings(group.id, settingsPayload(draft));
      if (result.ok) {
        toast.success(result.message);
        onDone();
      } else {
        toast.error(result.error);
      }
    });
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Налаштування запрошення</DialogTitle>
        <DialogDescription>Звертання в шапці та термін, до якого гості можуть відповісти.</DialogDescription>
      </DialogHeader>
      <InvitationSettingsFields value={draft} onChange={setDraft} autoGreeting={autoGreeting} />
      <DialogFooter>
        <Button onClick={save} disabled={pending} className="h-11 w-full sm:h-9 sm:w-auto">
          {pending ? <Loader2 className="animate-spin" /> : null}
          Зберегти
        </Button>
      </DialogFooter>
    </>
  );
}
