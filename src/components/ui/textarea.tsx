import * as React from "react"
import { cn } from "cn"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-16 w-full rounded-xl border border-hairline bg-canvas px-3 py-2 text-base transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-sage focus-visible:ring-2 focus-visible:ring-sage-light/60 disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-rose aria-invalid:ring-3 aria-invalid:ring-rose/40 md:text-sm",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
