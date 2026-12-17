"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { MailPlus, Pencil, Search, Trash2, UserRoundX, X } from "lucide-react";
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
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ATTENDANCE_LABELS, type GuestRow } from "@/lib/guests";
import { getInvitationStatus, INVITATION_STATUS_LABELS, type InvitationStatus } from "@/lib/invitations";
import { cn } from "@/lib/utils";
import { AddGuestForm } from "./add-guest";
import { AttendanceBadge, InvitationCell } from "./cells";
import { CreateInvitationDialog } from "./create-invitation-dialog";
import { detailLabel, GuestEditDialog } from "./guest-edit-dialog";
import { useGuests } from "./guests-context";
import { GuestStats } from "./guest-stats";

const ALL = "all";

function normalize(value: string) {
  return value.toLowerCase().replace(/[ʼ’']/g, "").trim();
}

const needLabel = (v: boolean | null) => (v === null ? "—" : v ? "так" : "ні");

/**
 * Вертикальний список гостей: рядки розділені тонкими лініями, чекбокс для групового вибору,
 * коротка інформація без горизонтального скролу і кнопка редагування в модальному вікні.
 */
export function GuestsList() {
  const { guests, removeGuests } = useGuests();

  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [attendanceFilter, setAttendanceFilter] = useState(ALL);
  const [invitationFilter, setInvitationFilter] = useState(ALL);
  const [selection, setSelection] = useState<Set<string>>(() => new Set());
  // Знімок обраних гостей на момент відкриття діалогу: після створення виділення
  // очищається, а діалог має й далі показувати тих самих гостей (без "мигання").
  const [invite, setInvite] = useState<{ open: boolean; guests: GuestRow[] }>({ open: false, guests: [] });
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editing, setEditing] = useState<{ open: boolean; id: string | null }>({ open: false, id: null });

  const rows = useMemo(() => {
    const query = normalize(deferredSearch);
    return guests.filter((g) => {
      if (attendanceFilter !== ALL && g.attendance !== attendanceFilter) return false;
      if (invitationFilter !== ALL && getInvitationStatus(g.group) !== invitationFilter) return false;
      if (!query) return true;
      return normalize([g.firstName, g.lastName, g.vocativeName, g.comment].filter(Boolean).join(" ")).includes(query);
    });
  }, [guests, deferredSearch, attendanceFilter, invitationFilter]);

  // Видалені гості автоматично випадають із виділення
  const selected = useMemo(() => guests.filter((g) => selection.has(g.id)), [guests, selection]);
  const allVisibleSelected = rows.length > 0 && rows.every((r) => selection.has(r.id));
  const someVisibleSelected = rows.some((r) => selection.has(r.id));
  const editingGuest = guests.find((g) => g.id === editing.id) ?? null;

  function toggle(id: string, checked: boolean) {
    setSelection((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function toggleAllVisible(checked: boolean) {
    setSelection((prev) => {
      const next = new Set(prev);
      for (const row of rows) {
        if (checked) next.add(row.id);
        else next.delete(row.id);
      }
      return next;
    });
  }

  const hasFilters = Boolean(search) || attendanceFilter !== ALL || invitationFilter !== ALL;
  const clearSelection = () => setSelection(new Set());

  async function handleDelete() {
    const ok = await removeGuests(selected.map((g) => g.id));
    if (ok) clearSelection();
  }

  return (
    <div className="grid gap-4">
      <GuestStats />

      <AddGuestForm />

      {/* Панель пошуку та фільтрів */}
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="relative sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted" strokeWidth={1.5} />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Пошук гостя"
            aria-label="Пошук гостя"
            className="h-11 pl-9 text-base sm:h-9"
          />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex">
          <Select value={attendanceFilter} onValueChange={setAttendanceFilter}>
            <SelectTrigger aria-label="Фільтр за присутністю" className="h-11 w-full sm:h-9 sm:w-40">
              <SelectValue>
                {attendanceFilter === ALL ? "Усі відповіді" : ATTENDANCE_LABELS[attendanceFilter as GuestRow["attendance"]]}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Усі відповіді</SelectItem>
              {(Object.keys(ATTENDANCE_LABELS) as GuestRow["attendance"][]).map((key) => (
                <SelectItem key={key} value={key}>
                  {ATTENDANCE_LABELS[key]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={invitationFilter} onValueChange={setInvitationFilter}>
            <SelectTrigger aria-label="Фільтр за запрошенням" className="h-11 w-full sm:h-9 sm:w-48">
              <SelectValue>
                {invitationFilter === ALL ? "Усі запрошення" : INVITATION_STATUS_LABELS[invitationFilter as InvitationStatus]}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Усі запрошення</SelectItem>
              {(Object.keys(INVITATION_STATUS_LABELS) as InvitationStatus[]).map((key) => (
                <SelectItem key={key} value={key}>
                  {INVITATION_STATUS_LABELS[key]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {hasFilters ? (
          <Button
            variant="ghost"
            className="h-11 sm:h-9"
            onClick={() => {
              setSearch("");
              setAttendanceFilter(ALL);
              setInvitationFilter(ALL);
            }}
          >
            <X />
            Скинути
          </Button>
        ) : null}
      </div>

      {/* Панель дій з виділеними (на мобільних — закріплена над нижньою навігацією) */}
      {selected.length > 0 ? (
        <div className="fixed inset-x-3 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-40 flex flex-wrap items-center gap-2 rounded-2xl border border-hairline bg-canvas/95 p-2 shadow-float backdrop-blur md:static md:inset-auto md:bg-sage-light/15 md:shadow-none">
          <span className="px-2 text-base font-semibold">Обрано: {selected.length}</span>
          <div className="ml-auto flex gap-2">
            <Button onClick={() => setInvite({ open: true, guests: selected })} className="h-11 md:h-9">
              <MailPlus />
              Створити запрошення
            </Button>
            <Button
              variant="destructive"
              size="icon"
              className="size-11 md:size-9"
              onClick={() => setConfirmDelete(true)}
              aria-label="Видалити обраних"
              title="Видалити обраних"
            >
              <Trash2 />
            </Button>
            <Button variant="ghost" size="icon" className="size-11 md:size-9" onClick={clearSelection} aria-label="Зняти виділення">
              <X />
            </Button>
          </div>
        </div>
      ) : null}

      {guests.length === 0 ? (
        <EmptyState icon={UserRoundX} title="Список гостей порожній" text="Додайте першого гостя у формі вище або вставте список." />
      ) : rows.length === 0 ? (
        <EmptyState icon={Search} title="Нікого не знайдено" text="Змініть пошук або фільтри." />
      ) : (
        <section aria-label="Список гостей">
          <label className="flex min-h-11 items-center gap-3 border-b border-hairline px-1 pb-2 text-base text-ink-muted">
            <Checkbox
              checked={allVisibleSelected ? true : someVisibleSelected ? "indeterminate" : false}
              onCheckedChange={(v) => toggleAllVisible(v === true)}
              aria-label="Обрати всіх"
            />
            Обрати всіх ({rows.length})
          </label>
          <ul className="divide-y divide-hairline border-b border-hairline">
            {rows.map((guest) => (
              <GuestListItem
                key={guest.id}
                guest={guest}
                selected={selection.has(guest.id)}
                onSelectedChange={(v) => toggle(guest.id, v)}
                onEdit={() => setEditing({ open: true, id: guest.id })}
              />
            ))}
          </ul>
        </section>
      )}

      {/* Відступ під закріплену панель дій на мобільних */}
      {selected.length > 0 ? <div className="h-16 md:hidden" aria-hidden /> : null}

      <GuestEditDialog
        guest={editingGuest}
        open={editing.open && editingGuest !== null}
        onOpenChange={(open) => setEditing((prev) => ({ ...prev, open }))}
        onDeleted={(id) => toggle(id, false)}
      />

      <CreateInvitationDialog
        open={invite.open}
        onOpenChange={(open) => setInvite((prev) => ({ ...prev, open }))}
        selected={invite.guests}
        onCreated={clearSelection}
      />

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Видалити {selected.length === 1 ? selected[0]?.firstName : `${selected.length} гостей`}?
            </AlertDialogTitle>
            <AlertDialogDescription>Гостей і їхні відповіді буде видалено назавжди.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Скасувати</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={handleDelete}>
              Видалити
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function GuestListItem({
  guest,
  selected,
  onSelectedChange,
  onEdit,
}: {
  guest: GuestRow;
  selected: boolean;
  onSelectedChange: (value: boolean) => void;
  onEdit: () => void;
}) {
  const fullName = [guest.firstName, guest.lastName].filter(Boolean).join(" ");
  return (
    <li
      data-selected={selected || undefined}
      aria-label={fullName}
      className="flex items-start gap-3 px-1 py-4 transition-colors data-selected:bg-sage-light/10 sm:gap-4"
    >
      <Checkbox
        checked={selected}
        onCheckedChange={(v) => onSelectedChange(v === true)}
        aria-label={`Обрати ${guest.firstName}`}
        className="mt-1"
      />
      <div className="grid min-w-0 flex-1 gap-2 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <h3 className="min-w-0 truncate text-lg leading-tight font-semibold text-ink">{fullName}</h3>
            <AttendanceBadge status={guest.attendance} />
          </div>
          <dl className="mt-1.5 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-[15px] text-ink">
            <div className="flex items-baseline gap-1.5">
              <dt className={detailLabel}>Готель</dt>
              <dd>{needLabel(guest.needsHotel)}</dd>
            </div>
            <div className="flex items-baseline gap-1.5">
              <dt className={detailLabel}>Трансфер</dt>
              <dd>{needLabel(guest.needsTransport)}</dd>
            </div>
            {guest.comment ? (
              <div className="flex min-w-0 basis-full items-baseline gap-1.5 sm:basis-auto">
                <dt className={cn(detailLabel, "shrink-0")}>Коментар гостя</dt>
                <dd className="min-w-0 truncate text-ink-muted italic">«{guest.comment}»</dd>
              </div>
            ) : null}
          </dl>
        </div>
        <InvitationCell guest={guest} />
      </div>
      <Button
        variant="ghost"
        size="icon"
        // По центру рядка (кнопка вища за рядок імені, тож верхнє вирівнювання піднімало її над центром)
        className="size-10 shrink-0 self-center text-sage-deep hover:bg-blush/35"
        onClick={onEdit}
        aria-label={`Редагувати ${fullName}`}
        title="Редагувати"
      >
        <Pencil strokeWidth={1.5} />
      </Button>
    </li>
  );
}

function EmptyState({ icon: Icon, title, text }: { icon: typeof Search; title: string; text: string }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-sage/40 px-6 py-12 text-center">
      <span className="mb-3 flex size-12 items-center justify-center rounded-full bg-blush/55 text-[#784950]">
        <Icon className="size-5" strokeWidth={1.5} />
      </span>
      <p className="text-xl font-semibold text-ink">{title}</p>
      <p className="mt-1 text-sm text-ink-muted">{text}</p>
    </div>
  );
}
