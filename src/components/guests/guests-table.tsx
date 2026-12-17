"use client";

import { useDeferredValue, useMemo, useState } from "react";
import {
  columnFilteringFeature,
  createColumnHelper,
  createFilteredRowModel,
  createSortedRowModel,
  filterFn_equalsString,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_text,
  tableFeatures,
  useTable,
  type ColumnFiltersState,
  type RowSelectionState,
  type SortingState,
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown, MailPlus, Search, Trash2, UserRoundX, X } from "lucide-react";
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
import { AddGuestForm, BulkAddDialog } from "./add-guest";
import {
  AttendanceSelect,
  EditableText,
  FormalitySelect,
  GenderSelect,
  InvitationCell,
  TriStateSelect,
  VocativeCell,
} from "./cells";
import { CreateInvitationDialog } from "./create-invitation-dialog";
import { GuestCard } from "./guest-card";
import { useGuests } from "./guests-context";
import { GuestStats } from "./guest-stats";

// ───────────── Конфігурація таблиці (стабільна, на рівні модуля) ─────────────

const features = tableFeatures({
  rowSelectionFeature,
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { text: sortFn_text },
  columnFilteringFeature,
  filteredRowModel: createFilteredRowModel(),
  filterFns: { equalsString: filterFn_equalsString },
});

const helper = createColumnHelper<typeof features, GuestRow>();

function SortHeader({ label, sorted, onClick }: { label: string; sorted: false | "asc" | "desc"; onClick?: (e: unknown) => void }) {
  const Icon = sorted === "asc" ? ArrowUp : sorted === "desc" ? ArrowDown : ArrowUpDown;
  return (
    <button type="button" onClick={onClick} className="-ml-2 inline-flex h-8 items-center gap-1 rounded-lg px-2 tracking-[0.12em] uppercase hover:bg-elevated hover:text-ink">
      {label}
      <Icon className={cn("size-3.5", !sorted && "opacity-40")} />
    </button>
  );
}

const columns = helper.columns([
  helper.display({
    id: "select",
    header: () => null, // рендериться окремо (вибір лише відфільтрованих рядків)
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(value === true)}
        aria-label={`Обрати ${row.original.firstName}`}
        className="size-5 md:size-4"
      />
    ),
  }),
  helper.accessor("firstName", {
    header: ({ column }) => (
      <SortHeader label="Ім'я" sorted={column.getIsSorted()} onClick={column.getToggleSortingHandler()} />
    ),
    sortFn: "text",
    cell: ({ row }) => <EditableText guest={row.original} field="firstName" label="Ім'я" className="font-medium" />,
  }),
  helper.accessor((g) => g.lastName ?? "", {
    id: "lastName",
    header: ({ column }) => (
      <SortHeader label="Прізвище" sorted={column.getIsSorted()} onClick={column.getToggleSortingHandler()} />
    ),
    sortFn: "text",
    cell: ({ row }) => <EditableText guest={row.original} field="lastName" label="Прізвище" />,
  }),
  helper.accessor((g) => g.vocativeName ?? "", {
    id: "vocativeName",
    header: "Кличний відмінок",
    enableSorting: false,
    cell: ({ row }) => <VocativeCell guest={row.original} />,
  }),
  helper.accessor("gender", {
    header: "Стать",
    enableSorting: false,
    cell: ({ row }) => <GenderSelect guest={row.original} />,
  }),
  helper.accessor("formality", {
    header: () => <span title="Для запрошень на одного гостя">Форма звертання</span>,
    enableSorting: false,
    cell: ({ row }) => <FormalitySelect guest={row.original} />,
  }),
  helper.accessor("attendance", {
    header: "Присутність",
    filterFn: "equalsString",
    enableSorting: false,
    cell: ({ row }) => <AttendanceSelect guest={row.original} />,
  }),
  helper.accessor((g) => String(g.needsHotel), {
    id: "needsHotel",
    header: "Готель",
    enableSorting: false,
    cell: ({ row }) => <TriStateSelect guest={row.original} field="needsHotel" label="Потрібен готель" />,
  }),
  helper.accessor((g) => String(g.needsTransport), {
    id: "needsTransport",
    header: "Трансфер",
    enableSorting: false,
    cell: ({ row }) => <TriStateSelect guest={row.original} field="needsTransport" label="Потрібен трансфер" />,
  }),
  helper.accessor((g) => g.comment ?? "", {
    id: "comment",
    header: "Коментар",
    enableSorting: false,
    cell: ({ row }) => <EditableText guest={row.original} field="comment" label="Коментар" multiline />,
  }),
  helper.accessor((g) => getInvitationStatus(g.group), {
    id: "invitation",
    header: "Запрошення",
    filterFn: "equalsString",
    enableSorting: false,
    cell: ({ row }) => <InvitationCell guest={row.original} />,
  }),
]);

/** Ширини та sticky-колонки (вибір + ім'я закріплені при горизонтальному скролі). */
const columnClass: Record<string, string> = {
  select: "sticky left-0 z-10 w-11 min-w-11 bg-inherit pl-3",
  firstName: "sticky left-11 z-10 min-w-36 bg-inherit shadow-[inset_-1px_0_0_var(--border)]",
  lastName: "min-w-36",
  vocativeName: "min-w-40",
  gender: "min-w-32",
  formality: "min-w-32",
  attendance: "min-w-32",
  needsHotel: "min-w-24",
  needsTransport: "min-w-24",
  comment: "min-w-48",
  invitation: "min-w-56",
};

const ALL = "all";

function normalize(value: string) {
  return value.toLowerCase().replace(/[ʼ’']/g, "").trim();
}

// ───────────── Компонент ─────────────

export function GuestsTable() {
  const { guests, removeGuests } = useGuests();

  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  // Знімок обраних гостей на момент відкриття діалогу: після створення виділення
  // очищається, а діалог має й далі показувати тих самих гостей (без "мигання").
  const [invite, setInvite] = useState<{ open: boolean; guests: GuestRow[] }>({ open: false, guests: [] });
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Пошук за повним ім'ям виконується до таблиці (щоб "Олена Коваленко" знаходило рядок).
  const data = useMemo(() => {
    const query = normalize(deferredSearch);
    if (!query) return guests;
    return guests.filter((g) =>
      normalize([g.firstName, g.lastName, g.vocativeName, g.comment].filter(Boolean).join(" ")).includes(query),
    );
  }, [guests, deferredSearch]);

  const table = useTable({
    features,
    columns,
    data,
    getRowId: (row) => row.id,
    state: { rowSelection, sorting, columnFilters },
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
  });

  const rows = table.getRowModel().rows;
  const selected = useMemo(() => guests.filter((g) => rowSelection[g.id]), [guests, rowSelection]);
  const allVisibleSelected = rows.length > 0 && rows.every((r) => r.getIsSelected());
  const someVisibleSelected = rows.some((r) => r.getIsSelected());

  function toggleAllVisible(checked: boolean) {
    setRowSelection((prev) => {
      const next = { ...prev };
      for (const row of rows) {
        if (checked) next[row.id] = true;
        else delete next[row.id];
      }
      return next;
    });
  }

  const filterValue = (id: string) => (columnFilters.find((f) => f.id === id)?.value as string | undefined) ?? ALL;
  function setFilter(id: string, value: string) {
    setColumnFilters((prev) => [...prev.filter((f) => f.id !== id), ...(value === ALL ? [] : [{ id, value }])]);
  }

  const hasFilters = Boolean(search) || columnFilters.length > 0;
  const clearSelection = () => setRowSelection({});

  async function handleDelete() {
    const ids = selected.map((g) => g.id);
    const ok = await removeGuests(ids);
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
            className="h-11 pl-9 text-base sm:h-9 sm:text-sm"
          />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex">
          <Select value={filterValue("attendance")} onValueChange={(v) => setFilter("attendance", v)}>
            <SelectTrigger aria-label="Фільтр за присутністю" className="h-11 w-full sm:h-9 sm:w-40">
              <SelectValue>
                {filterValue("attendance") === ALL
                  ? "Усі відповіді"
                  : ATTENDANCE_LABELS[filterValue("attendance") as GuestRow["attendance"]]}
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
          <Select value={filterValue("invitation")} onValueChange={(v) => setFilter("invitation", v)}>
            <SelectTrigger aria-label="Фільтр за запрошенням" className="h-11 w-full sm:h-9 sm:w-48">
              <SelectValue>
                {filterValue("invitation") === ALL
                  ? "Усі запрошення"
                  : INVITATION_STATUS_LABELS[filterValue("invitation") as InvitationStatus]}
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
              setColumnFilters([]);
            }}
          >
            <X />
            Скинути
          </Button>
        ) : null}
        <div className="sm:ml-auto">
          <BulkAddDialog />
        </div>
      </div>

      {/* Панель дій з виділеними (на мобільних — закріплена знизу) */}
      {selected.length > 0 ? (
        <div className="fixed inset-x-3 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-40 flex flex-wrap items-center gap-2 rounded-2xl border border-hairline bg-elevated/95 p-2 shadow-float backdrop-blur md:static md:inset-auto md:bg-surface md:shadow-none">
          <span className="px-2 text-sm font-medium">Обрано: {selected.length}</span>
          <div className="ml-auto flex gap-2">
            <Button onClick={() => setInvite({ open: true, guests: selected })} className="h-11 md:h-8">
              <MailPlus />
              Створити запрошення
            </Button>
            <Button
              variant="destructive"
              size="icon"
              className="size-11 md:size-8"
              onClick={() => setConfirmDelete(true)}
              aria-label="Видалити обраних"
              title="Видалити обраних"
            >
              <Trash2 />
            </Button>
            <Button variant="ghost" size="icon" className="size-11 md:size-8" onClick={clearSelection} aria-label="Зняти виділення">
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
        <>
          {/* Desktop / планшет: таблиця з горизонтальним скролом і закріпленим ім'ям */}
          <div className="hidden overflow-hidden rounded-3xl border border-hairline bg-elevated md:block">
            <div className="overflow-x-auto overscroll-x-contain">
              <table className="w-full border-collapse text-sm">
                <thead className="text-left text-[10px] font-medium tracking-[0.12em] text-ink-muted uppercase">
                  {table.getHeaderGroups().map((group) => (
                    <tr key={group.id} className="bg-surface">
                      {group.headers.map((header) => (
                        <th key={header.id} scope="col" className={cn("h-11 px-2 font-medium whitespace-nowrap", columnClass[header.column.id])}>
                          {header.column.id === "select" ? (
                            <Checkbox
                              checked={allVisibleSelected ? true : someVisibleSelected ? "indeterminate" : false}
                              onCheckedChange={(v) => toggleAllVisible(v === true)}
                              aria-label="Обрати всіх"
                            />
                          ) : header.isPlaceholder ? null : (
                            <table.FlexRender header={header} />
                          )}
                        </th>
                      ))}
                    </tr>
                  ))}
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr
                      key={row.id}
                      data-selected={row.getIsSelected() || undefined}
                      // Суцільні кольори фону: напівпрозорий фон "просвічував" би крізь sticky-колонки
                      className="border-t border-hairline bg-elevated transition-colors hover:bg-[#fbf6ee] data-selected:bg-[#f3f2e6]"
                    >
                      {row.getAllCells().map((cell) => (
                        <td key={cell.id} className={cn("px-2 py-1.5 align-middle", columnClass[cell.column.id])}>
                          <table.FlexRender cell={cell} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile: картки з inline-редагуванням */}
          <div className="grid gap-3 md:hidden">
            <label className="flex min-h-10 items-center gap-3 px-1 text-sm text-ink-muted">
              <Checkbox
                checked={allVisibleSelected ? true : someVisibleSelected ? "indeterminate" : false}
                onCheckedChange={(v) => toggleAllVisible(v === true)}
              />
              Обрати всіх ({rows.length})
            </label>
            {rows.map((row) => (
              <GuestCard
                key={row.id}
                guest={row.original}
                selected={row.getIsSelected()}
                onSelectedChange={(v) => row.toggleSelected(v)}
              />
            ))}
          </div>
        </>
      )}

      {/* Відступ під закріплену панель дій на мобільних */}
      {selected.length > 0 ? <div className="h-16 md:hidden" aria-hidden /> : null}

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

function EmptyState({ icon: Icon, title, text }: { icon: typeof Search; title: string; text: string }) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed border-[#d5ccb9] bg-elevated px-6 py-12 text-center">
      <span className="mb-3 flex size-12 items-center justify-center rounded-full bg-blush/55 text-[#784950]">
        <Icon className="size-5" strokeWidth={1.5} />
      </span>
      <p className="font-serif text-xl font-semibold text-ink">{title}</p>
      <p className="mt-1 text-sm text-ink-muted">{text}</p>
    </div>
  );
}
