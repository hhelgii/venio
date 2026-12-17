"use client";

import { ChevronDown } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import type { GuestRow } from "@/lib/guests";
import { cn } from "@/lib/utils";
import {
  AttendanceSelect,
  EditableText,
  FormalitySelect,
  GenderSelect,
  InvitationCell,
  TriStateSelect,
  VocativeCell,
} from "./cells";

/** Мобільне представлення гостя: усі поля редагуються inline, деталі — в розгортці. */
export function GuestCard({
  guest,
  selected,
  onSelectedChange,
}: {
  guest: GuestRow;
  selected: boolean;
  onSelectedChange: (value: boolean) => void;
}) {
  const fullName = [guest.firstName, guest.lastName].filter(Boolean).join(" ");

  return (
    <article
      aria-label={fullName}
      className={cn("rounded-3xl border border-hairline bg-elevated p-4 transition-colors", selected && "border-sage/60 bg-[#f3f2e6]")}
    >
      <div className="flex items-center gap-3">
        <Checkbox
          checked={selected}
          onCheckedChange={(v) => onSelectedChange(v === true)}
          aria-label={`Обрати ${guest.firstName}`}
        />
        <h3 className="min-w-0 flex-1 truncate font-serif text-lg font-semibold text-ink">{fullName}</h3>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <div className="col-span-2">
          <AttendanceSelect guest={guest} />
        </div>
        <Labeled label="Готель">
          <TriStateSelect guest={guest} field="needsHotel" label="Потрібен готель" />
        </Labeled>
        <Labeled label="Трансфер">
          <TriStateSelect guest={guest} field="needsTransport" label="Потрібен трансфер" />
        </Labeled>
        <div className="col-span-2">
          <Labeled label="Коментар гостя">
            <EditableText guest={guest} field="comment" label="Коментар" className="border" multiline />
          </Labeled>
        </div>
        <div className="col-span-2 min-w-0">
          <InvitationCell guest={guest} />
        </div>
      </div>

      <details className="group mt-2 border-t pt-2">
        <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between text-sm text-ink-muted [&::-webkit-details-marker]:hidden">
          Ім&apos;я та звертання
          <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
        </summary>
        <div className="grid grid-cols-2 gap-2 pt-1">
          <Labeled label="Ім'я">
            <EditableText guest={guest} field="firstName" label="Ім'я" className="border" />
          </Labeled>
          <Labeled label="Прізвище">
            <EditableText guest={guest} field="lastName" label="Прізвище" className="border" />
          </Labeled>
          <div className="col-span-2">
            <Labeled label="Кличний відмінок">
              <VocativeCell guest={guest} className="border" />
            </Labeled>
          </div>
          <Labeled label="Стать">
            <GenderSelect guest={guest} />
          </Labeled>
          <Labeled label="Форма звертання">
            <FormalitySelect guest={guest} />
          </Labeled>
        </div>
      </details>
    </article>
  );
}

function Labeled({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid min-w-0 gap-1">
      <span className="text-[10px] font-medium tracking-[0.12em] text-ink-muted uppercase">{label}</span>
      {children}
    </div>
  );
}
