"use client"

import * as React from "react"
import { cn } from "cn"
import { Checkbox as CheckboxPrimitive } from "radix-ui"
import { CheckIcon, MinusIcon } from "lucide-react"

const tones = {
  sage: "hover:border-sage data-checked:border-sage data-checked:bg-sage data-[state=indeterminate]:border-sage data-[state=indeterminate]:bg-sage",
  rose: "hover:border-rose data-checked:border-rose data-checked:bg-rose data-[state=indeterminate]:border-rose data-[state=indeterminate]:bg-rose",
}

/**
 * Мʼякий тактильний чекбокс: 20px, заокруглення 6px, кремовий фон.
 * Невидима зона `after:` збільшує область натискання для пальця.
 */
function Checkbox({
  className,
  tone = "sage",
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root> & { tone?: keyof typeof tones }) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "group/checkbox peer relative flex size-5 shrink-0 items-center justify-center rounded-[6px] border-[1.5px] border-[#d5ccb9] bg-elevated text-canvas transition-colors outline-none after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:ring-2 focus-visible:ring-sage-light/60 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20",
        tones[tone],
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center text-current transition-none [&>svg]:size-3.5 [&>svg]:stroke-[2.25]"
      >
        <CheckIcon className="group-data-[state=indeterminate]/checkbox:hidden" />
        <MinusIcon className="hidden group-data-[state=indeterminate]/checkbox:block" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
