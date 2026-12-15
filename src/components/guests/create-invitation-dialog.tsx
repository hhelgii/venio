"use client";

import { useState, useTransition } from "react";
import { Check, Copy, Loader2, MailPlus, TriangleAlert } from "lucide-react";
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
import { formatGreeting } from "@/lib/greeting";
import { FORMALITY_LABELS, type GuestRow } from "@/lib/guests";
import { createInvitation } from "@/server/actions/guests";
import { copyText } from "./copy";
import { invitationUrl, useGuests } from "./guests-context";
import {
  emptyInvitationSettings,
  InvitationSettingsFields,
  settingsPayload,
  type InvitationSettingsDraft,
} from "./invitation-settings";

export function CreateInvitationDialog({
  open,
  onOpenChange,
  selected,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selected: GuestRow[];
  onCreated: () => void;
}) {
  const { eventId } = useGuests();
  const [settings, setSettings] = useState<InvitationSettingsDraft>(emptyInvitationSettings);
  const [moveExisting, setMoveExisting] = useState(false);
  const [created, setCreated] = useState<{ url: string; greeting: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [pending, startTransition] = useTransition();

  const alreadyInvited = selected.filter((g) => g.group);
  const autoGreeting = formatGreeting(selected);
  const greeting = (settings.useCustom && settings.customSalutation.trim()) || autoGreeting;
  const single = selected.length === 1 ? selected[0] : null;

  function handleOpenChange(next: boolean) {
    if (!next) {
      setSettings(emptyInvitationSettings);
      setMoveExisting(false);
      setCreated(null);
      setCopied(false);
    }
    onOpenChange(next);
  }

  function submit() {
    startTransition(async () => {
      const result = await createInvitation(
        eventId,
        selected.map((g) => g.id),
        { ...settingsPayload(settings), moveExisting },
      );
      if (result.ok && result.data) {
        setCreated({ url: invitationUrl(result.data.slug), greeting });
        onCreated();
      } else if (!result.ok) {
        toast.error(result.error);
      }
    });
  }

  async function copy() {
    if (!created) return;
    const ok = await copyText(created.url);
    setCopied(ok);
    if (ok) toast.success("Посилання скопійовано");
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md">
        {created ? (
          <>
            <DialogHeader>
              <DialogTitle>Запрошення готове</DialogTitle>
              <DialogDescription>Надішліть це посилання гостям у месенджері.</DialogDescription>
            </DialogHeader>
            <p className="rounded-lg bg-muted px-3 py-2 font-serif text-lg">{created.greeting}</p>
            <div className="flex gap-2">
              <Input readOnly value={created.url} className="h-11 text-base sm:h-9 sm:text-sm" onFocus={(e) => e.currentTarget.select()} aria-label="Посилання на запрошення" />
              <Button onClick={copy} className="h-11 shrink-0 sm:h-9" aria-label="Скопіювати посилання">
                {copied ? <Check /> : <Copy />}
                <span className="hidden sm:inline">{copied ? "Скопійовано" : "Копіювати"}</span>
              </Button>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => handleOpenChange(false)} className="h-11 w-full sm:h-9 sm:w-auto">
                Готово
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Створити запрошення</DialogTitle>
              <DialogDescription>
                Одне посилання для {selected.length === 1 ? "гостя" : `${selected.length} гостей`}. Кожен зможе відповісти окремо.
              </DialogDescription>
            </DialogHeader>

            <InvitationSettingsFields value={settings} onChange={setSettings} autoGreeting={autoGreeting} />

            {single ? (
              <p className="text-xs text-muted-foreground">
                Звертання до гостя: {FORMALITY_LABELS[single.formality]}. Змінити можна в колонці «Форма звертання».
              </p>
            ) : null}

            {alreadyInvited.length > 0 ? (
              <div className="grid gap-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                <p className="flex gap-2">
                  <TriangleAlert className="mt-0.5 size-4 shrink-0" />
                  <span>
                    Вже мають запрошення: {alreadyInvited.map((g) => g.firstName).join(", ")}. Їх буде перенесено в нове,
                    а старі посилання без гостей перестануть працювати.
                  </span>
                </p>
                <label className="flex min-h-10 items-center gap-2 font-medium">
                  <Checkbox checked={moveExisting} onCheckedChange={(v) => setMoveExisting(v === true)} />
                  Так, перенести
                </label>
              </div>
            ) : null}

            <DialogFooter>
              <Button
                onClick={submit}
                disabled={pending || selected.length === 0 || (alreadyInvited.length > 0 && !moveExisting)}
                className="h-11 w-full sm:h-9 sm:w-auto"
              >
                {pending ? <Loader2 className="animate-spin" /> : <MailPlus />}
                Створити запрошення
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
