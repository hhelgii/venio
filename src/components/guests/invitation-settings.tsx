"use client";

import { useId, useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "@/lib/toast";
import { DateTimePicker } from "@/components/ui/date-time-picker";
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
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Formality } from "@/generated/prisma/enums";
import { dateToLocalInput, formatEventDate } from "@/lib/dates";
import { formatGreeting, resolvePrefix, salutationOptions, toneOf } from "@/lib/greeting";
import { FORMALITY_LABELS, type GuestRow } from "@/lib/guests";
import { cn } from "@/lib/utils";
import { updateInvitationSettings } from "@/server/actions/guests";
import { useGuests } from "./guests-context";

const control = "h-11 text-base sm:h-9 sm:text-sm";

export type InvitationSettingsDraft = {
  /** Вступне слово зі списку; "" — за замовчуванням (Дорогий / Дорога / Дорогі) */
  salutationPrefix: string;
  /** «ти»/«Ви» для запрошення на одного гостя; null — як зараз у гостя */
  formality: Formality | null;
  useCustom: boolean;
  customSalutation: string;
  /** Значення datetime-local у часовому поясі події; "" — дедлайн події */
  expiresAt: string;
};

export const emptyInvitationSettings: InvitationSettingsDraft = {
  salutationPrefix: "",
  formality: null,
  useCustom: false,
  customSalutation: "",
  expiresAt: "",
};

/** Що піде на сервер: без галочки власне звертання очищується. */
export function settingsPayload(draft: InvitationSettingsDraft) {
  return {
    salutationPrefix: draft.salutationPrefix,
    customSalutation: draft.useCustom ? draft.customSalutation : "",
    expiresAt: draft.expiresAt,
    formality: draft.formality ?? undefined,
  };
}

/**
 * Звертання (вступне слово / власний текст, «ти»/«Ви») + власний термін відповіді
 * з живим превʼю привітання. Спільні для створення запрошення та редагування наявного.
 */
export function InvitationSettingsFields({
  value,
  onChange,
  guests,
}: {
  value: InvitationSettingsDraft;
  onChange: (value: InvitationSettingsDraft) => void;
  /** Гості запрошення — від їхньої кількості й статі залежать варіанти звертання */
  guests: GuestRow[];
}) {
  const { event } = useGuests();
  const id = useId();
  const single = guests.length === 1 ? guests[0] : null;
  const options = salutationOptions(guests);
  const prefix = resolvePrefix(value.salutationPrefix, guests);
  const formality = value.formality ?? single?.formality ?? "VY";
  const greeting =
    value.useCustom && value.customSalutation.trim() ? value.customSalutation.trim() : formatGreeting(guests, prefix);
  const eventDeadline = event.rsvpDeadline ? formatEventDate(new Date(event.rsvpDeadline), event.timezone) : null;

  function selectPrefix(next: string) {
    // «Шановний / Шановна» — шанобливе звертання: за замовчуванням текст на «Ви» (можна змінити)
    const respectful = single && toneOf(next) === "RESPECTED";
    onChange({ ...value, salutationPrefix: next, ...(respectful && { formality: "VY" as const }) });
  }

  return (
    <div className="grid gap-4">
      <div className="grid gap-1.5" aria-live="polite">
        <span className="eyebrow">Попередній перегляд привітання</span>
        <p data-testid="greeting-preview" className="rounded-2xl border border-hairline bg-sage-light/15 px-4 py-3 font-serif text-xl leading-snug break-words text-ink">
          {greeting}
        </p>
      </div>

      <div className={cn("grid gap-3", single && "sm:grid-cols-2")}>
        {!value.useCustom ? (
          <div className="grid gap-1.5">
            <Label htmlFor={`${id}-prefix`}>Звертання</Label>
            <Select value={prefix} onValueChange={selectPrefix}>
              <SelectTrigger id={`${id}-prefix`} className={cn(control, "w-full")}>
                <SelectValue>{prefix}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {options.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ) : null}
        {single ? (
          <div className="grid gap-1.5">
            <Label htmlFor={`${id}-formality`}>Текст запрошення</Label>
            <Select value={formality} onValueChange={(v) => onChange({ ...value, formality: v as Formality })}>
              <SelectTrigger id={`${id}-formality`} className={cn(control, "w-full")}>
                <SelectValue>{FORMALITY_LABELS[formality]}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(FORMALITY_LABELS) as Formality[]).map((key) => (
                  <SelectItem key={key} value={key}>
                    {FORMALITY_LABELS[key]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ) : null}
      </div>

      <div className="grid gap-2">
        <label className="flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-2xl border border-hairline bg-sage-light/10 px-4 py-2 text-sm font-medium text-ink">
          Вказати власне звертання
          <Switch
            checked={value.useCustom}
            onCheckedChange={(v) => onChange({ ...value, useCustom: v })}
          />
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
              Замінює привітання в шапці. У формі відповіді кожен гість однаково відповідає окремо.
            </p>
          </div>
        ) : null}
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor={`${id}-expires`}>Власний термін відповіді</Label>
        <div className="flex gap-2">
          <DateTimePicker
            id={`${id}-expires`}
            value={value.expiresAt}
            onValueChange={(expiresAt) => onChange({ ...value, expiresAt })}
            defaultTime="23:59"
            placeholder="Як у події"
            marks={
              event.rsvpDeadline
                ? [{ day: dateToLocalInput(new Date(event.rsvpDeadline), event.timezone).slice(0, 10), label: "Дедлайн події" }]
                : []
            }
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

type GroupSettings = NonNullable<GuestRow["group"]>;

/** Редагування наявного запрошення: звертання і термін відповіді. */
export function InvitationSettingsDialog({
  open,
  onOpenChange,
  group,
  members,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  group: GroupSettings;
  /** Гості цього запрошення */
  members: GuestRow[];
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md">
        {/* Вміст монтується при кожному відкритті — поля заповнюються актуальними значеннями */}
        <SettingsForm group={group} members={members} onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function SettingsForm({ group, members, onDone }: { group: GroupSettings; members: GuestRow[]; onDone: () => void }) {
  const { event } = useGuests();
  const [draft, setDraft] = useState<InvitationSettingsDraft>(() => ({
    // Збережене слово узгоджуємо з актуальним складом гостей ("Шановна" → "Шановні")
    salutationPrefix: group.salutationPrefix ? resolvePrefix(group.salutationPrefix, members) : "",
    formality: null,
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
      <InvitationSettingsFields value={draft} onChange={setDraft} guests={members} />
      <DialogFooter>
        <Button onClick={save} disabled={pending} className="h-11 w-full sm:h-9 sm:w-auto">
          {pending ? <Loader2 className="animate-spin" /> : null}
          Зберегти
        </Button>
      </DialogFooter>
    </>
  );
}
