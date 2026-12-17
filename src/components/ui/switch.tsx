"use client"

import * as React from "react"
import { cn } from "cn"
import { Switch as SwitchPrimitive } from "radix-ui"

const tones = {
  sage: "data-[state=checked]:bg-sage",
  rose: "data-[state=checked]:bg-rose",
}

/** Тогл-«пігулка» 44×24 з кремовим повзунком 20px. */
function Switch({
  className,
  tone = "sage",
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root> & { tone?: keyof typeof tones }) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "peer relative inline-flex h-6 w-11 shrink-0 items-center rounded-full bg-sage-light/35 p-0.5 transition-colors duration-200 outline-none after:absolute after:-inset-2 focus-visible:ring-2 focus-visible:ring-sage-light/60 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:cursor-not-allowed disabled:opacity-50",
        tones[tone],
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none block size-5 rounded-full bg-canvas shadow-[0_1px_3px_rgba(119,140,100,0.3)] transition-transform duration-200 data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0"
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
