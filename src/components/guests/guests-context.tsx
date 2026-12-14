"use client";

import { createContext, use, useEffect, useMemo, useOptimistic, useTransition, type ReactNode } from "react";
import { toast } from "sonner";
import { formatGreeting } from "@/lib/greeting";
import type { EditableGuestField, GuestRow } from "@/lib/guests";
import { invitationPath } from "@/lib/invitations";
import { deleteGuests, dissolveInvitation, updateGuestField } from "@/server/actions/guests";
import { copyText } from "./copy";

type Patch =
  | { type: "update"; id: string; field: EditableGuestField; value: unknown }
  | { type: "delete"; ids: string[] }
  | { type: "dissolve"; groupId: string };

function reducer(state: GuestRow[], patch: Patch): GuestRow[] {
  switch (patch.type) {
    case "update":
      return state.map((g) => (g.id === patch.id ? { ...g, [patch.field]: patch.value } : g));
    case "delete": {
      const ids = new Set(patch.ids);
      return state.filter((g) => !ids.has(g.id));
    }
    case "dissolve":
      return state.map((g) => (g.group?.id === patch.groupId ? { ...g, group: null } : g));
  }
}

type GuestsContextValue = {
  eventId: string;
  guests: GuestRow[];
  /** groupId → привітання ("Дорогі Олено та Тарасе!") */
  greetings: Map<string, string>;
  pending: boolean;
  updateField: (id: string, field: EditableGuestField, value: unknown) => void;
  removeGuests: (ids: string[]) => Promise<boolean>;
  dissolve: (groupId: string) => void;
  copyInvitationLink: (slug: string) => void;
};

const GuestsContext = createContext<GuestsContextValue | null>(null);

export function useGuests() {
  const ctx = use(GuestsContext);
  if (!ctx) throw new Error("useGuests must be used within GuestsProvider");
  return ctx;
}

export function invitationUrl(slug: string) {
  return new URL(invitationPath(slug), window.location.origin).toString();
}

export function GuestsProvider({
  eventId,
  guests: serverGuests,
  children,
}: {
  eventId: string;
  guests: GuestRow[];
  children: ReactNode;
}) {
  // Оптимістичні зміни: UI оновлюється одразу, а після відповіді сервера
  // (revalidatePath) стан синхронізується з БД; при помилці — відкат.
  const [guests, applyPatch] = useOptimistic(serverGuests, reducer);
  const [pending, startTransition] = useTransition();

  // Зміни зберігаються в черзі server actions — попереджаємо, якщо користувач
  // закриває вкладку до завершення збереження.
  useEffect(() => {
    if (!pending) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [pending]);

  const greetings = useMemo(() => {
    const byGroup = new Map<string, GuestRow[]>();
    for (const guest of guests) {
      if (!guest.group) continue;
      byGroup.set(guest.group.id, [...(byGroup.get(guest.group.id) ?? []), guest]);
    }
    return new Map([...byGroup].map(([id, members]) => [id, formatGreeting(members)]));
  }, [guests]);

  const value: GuestsContextValue = {
    eventId,
    guests,
    greetings,
    pending,
    updateField(id, field, fieldValue) {
      startTransition(async () => {
        applyPatch({ type: "update", id, field, value: fieldValue });
        const result = await updateGuestField(id, field, fieldValue);
        if (!result.ok) toast.error(result.error);
      });
    },
    removeGuests(ids) {
      return new Promise((resolve) => {
        startTransition(async () => {
          applyPatch({ type: "delete", ids });
          const result = await deleteGuests(eventId, ids);
          if (result.ok) toast.success(result.message);
          else toast.error(result.error);
          resolve(result.ok);
        });
      });
    },
    dissolve(groupId) {
      startTransition(async () => {
        applyPatch({ type: "dissolve", groupId });
        const result = await dissolveInvitation(groupId);
        if (result.ok) toast.success(result.message);
        else toast.error(result.error);
      });
    },
    copyInvitationLink(slug) {
      const url = invitationUrl(slug);
      void copyText(url).then((ok) =>
        ok ? toast.success("Посилання скопійовано") : toast.info(url, { description: "Скопіюйте посилання вручну" }),
      );
    },
  };

  return <GuestsContext value={value}>{children}</GuestsContext>;
}
