"use client";

import { useState } from "react";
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
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ATTENDANCE_LABELS, type GuestRow } from "@/lib/guests";
import { getInvitationStatus, INVITATION_STATUS_LABELS, type InvitationStatus } from "@/lib/invitations";
import { cn } from "@/lib/utils";
import { invitationUrl, useGuests } from "./guests-context";
import { InvitationSettingsDialog } from "./invitation-settings";

// ───────────── Присутність ─────────────

/** Статуси відповіді — мʼякі пастельні «пігулки» */
const attendanceStyles: Record<GuestRow["attendance"], string> = {
  PENDING: "bg-sage-light/15 text-ink-muted",
  CONFIRMED: "bg-sage-light/35 text-[#3d4c32]",
  DECLINED: "bg-blush/65 text-[#784950]",
};

export function AttendanceBadge({ status }: { status: GuestRow["attendance"] }) {
  return (
    <Badge variant="outline" className={cn("shrink-0 border-transparent", attendanceStyles[status])}>
      {ATTENDANCE_LABELS[status]}
    </Badge>
  );
}

// ───────────── Запрошення ─────────────

const statusBadge: Record<InvitationStatus, string> = {
  NONE: "border-dashed border-sage/40! text-ink-muted",
  CREATED: "bg-sage-light/15 text-ink-muted",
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
        className="size-10 shrink-0 md:size-9"
        onClick={() => copyInvitationLink(group.slug)}
        aria-label="Скопіювати посилання на запрошення"
        title="Скопіювати посилання"
      >
        <Copy />
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="size-10 shrink-0 md:size-9" aria-label="Дії із запрошенням">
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
