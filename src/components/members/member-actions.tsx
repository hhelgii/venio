"use client";

import { useTransition } from "react";
import { Loader2, RotateCw, Trash2, X } from "lucide-react";
import { toast } from "@/lib/toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { removeMember, resendInvite, revokeInvite } from "@/server/actions/members";
import type { ActionResult } from "@/server/actions/types";

function useAction() {
  const [pending, startTransition] = useTransition();
  const run = (fn: () => Promise<ActionResult>) =>
    startTransition(async () => {
      const result = await fn();
      if (result.ok) {
        if (result.message) toast.success(result.message);
      } else {
        toast.error(result.error);
      }
    });
  return { pending, run };
}

export function InviteActions({ inviteId }: { inviteId: string }) {
  const { pending, run } = useAction();
  return (
    <div className="flex gap-1">
      <Button
        variant="ghost"
        size="icon"
        className="size-10 sm:size-8"
        disabled={pending}
        onClick={() => run(() => resendInvite(inviteId))}
        aria-label="Надіслати повторно"
        title="Надіслати повторно"
      >
        {pending ? <Loader2 className="animate-spin" /> : <RotateCw />}
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="size-10 text-destructive sm:size-8"
        disabled={pending}
        onClick={() => run(() => revokeInvite(inviteId))}
        aria-label="Скасувати запрошення"
        title="Скасувати запрошення"
      >
        <X />
      </Button>
    </div>
  );
}

export function RemoveMemberButton({
  memberId,
  name,
  isSelf,
}: {
  memberId: string;
  name: string;
  isSelf: boolean;
}) {
  const { pending, run } = useAction();
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-10 text-destructive sm:size-8"
          disabled={pending}
          aria-label={isSelf ? "Залишити подію" : `Видалити ${name}`}
          title={isSelf ? "Залишити подію" : "Видалити"}
        >
          {pending ? <Loader2 className="animate-spin" /> : <Trash2 />}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{isSelf ? "Залишити подію?" : `Видалити ${name}?`}</AlertDialogTitle>
          <AlertDialogDescription>
            {isSelf
              ? "Ви втратите доступ до цієї події. Повернутися можна лише за новим запрошенням."
              : "Ця людина втратить доступ до керування подією."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Скасувати</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={() => run(() => removeMember(memberId))}>
            {isSelf ? "Залишити" : "Видалити"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
