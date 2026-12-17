"use client";

import { useActionState, useEffect, useRef, startTransition, type FormEvent } from "react";
import { Loader2, Send } from "lucide-react";
import { toast } from "@/lib/toast";
import { fieldControl } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { initialActionState, type ActionResult } from "@/server/actions/types";

export function InviteForm({
  action,
}: {
  action: (prev: ActionResult, formData: FormData) => Promise<ActionResult>;
}) {
  const [state, formAction, pending] = useActionState(action, initialActionState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok && state.message) {
      toast.success(state.message);
      formRef.current?.reset();
    }
    if (!state.ok) toast.error(state.error);
  }, [state]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="grid gap-2" noValidate>
      <Label htmlFor="invite-email">Запросити співорганізатора</Label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          id="invite-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="off"
          placeholder="partner@example.com"
          required
          className={fieldControl}
          aria-invalid={!state.ok || undefined}
        />
        <Button type="submit" disabled={pending} className="h-11 shrink-0 sm:h-9">
          {pending ? <Loader2 className="animate-spin" /> : <Send />}
          Надіслати
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        Співорганізатор отримає лист і матиме повні права керування подією.
      </p>
    </form>
  );
}
