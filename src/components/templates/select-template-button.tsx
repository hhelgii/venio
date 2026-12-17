"use client";

import { useTransition } from "react";
import { Check, Loader2 } from "lucide-react";
import { toast } from "@/lib/toast";
import { Button } from "@/components/ui/button";
import { setEventTemplate } from "@/server/actions/templates";

export function SelectTemplateButton({ eventId, templateKey, active }: { eventId: string; templateKey: string; active: boolean }) {
  const [pending, startTransition] = useTransition();
  if (active) {
    return (
      <Button variant="secondary" disabled className="h-11 w-full sm:h-9">
        <Check />
        Використовується
      </Button>
    );
  }
  return (
    <Button
      className="h-11 w-full sm:h-9"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          const result = await setEventTemplate(eventId, templateKey);
          if (result.ok) toast.success(result.message);
          else toast.error(result.error);
        })
      }
    >
      {pending ? <Loader2 className="animate-spin" /> : null}
      Обрати шаблон
    </Button>
  );
}
