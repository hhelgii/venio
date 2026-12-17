"use client"

import type { ReactNode } from "react"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import { AlertCircle, Check, Info, Loader2, Sparkles, X } from "lucide-react"

/** Великий круглий значок зліва (як у референсі «All set.»). */
function ToastIcon({ className, children }: { className: string; children: ReactNode }) {
  return (
    <span className={`flex size-11 shrink-0 items-center justify-center rounded-full ${className}`}>{children}</span>
  )
}

/**
 * Сповіщення Venio: кремова картка з мʼякою тінню, круглий пастельний значок,
 * короткий заголовок + спокійний підпис, тонкий хрестик закриття.
 * `unstyled` вимикає стилі Sonner — лишаються лише його позиціонування й анімації.
 */
const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      className="toaster group"
      // Sonner задає власний font-family — повертаємо шрифт інтерфейсу
      style={{ fontFamily: "inherit" }}
      closeButton
      icons={{
        success: (
          <ToastIcon className="bg-sage-light/40 text-[#334527]">
            <Check className="size-5" strokeWidth={1.75} />
          </ToastIcon>
        ),
        info: (
          <ToastIcon className="bg-blush/70 text-[#784950]">
            <Info className="size-5" strokeWidth={1.75} />
          </ToastIcon>
        ),
        warning: (
          <ToastIcon className="bg-blush/70 text-[#784950]">
            <Sparkles className="size-5" strokeWidth={1.75} />
          </ToastIcon>
        ),
        error: (
          <ToastIcon className="bg-rose/60 text-[#6e343c]">
            <AlertCircle className="size-5" strokeWidth={1.75} />
          </ToastIcon>
        ),
        loading: (
          <ToastIcon className="bg-sage-light/15 text-sage-deep">
            <Loader2 className="size-5 animate-spin" strokeWidth={1.75} />
          </ToastIcon>
        ),
        close: <X className="size-4" strokeWidth={1.5} />,
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "relative flex w-full max-w-[calc(100vw-2rem)] items-center gap-4 rounded-[22px] border border-sage/20 bg-canvas py-4 pr-11 pl-4 text-ink shadow-float sm:pl-5",
          icon: "flex shrink-0 items-center justify-center",
          content: "grid min-w-0 flex-1 gap-0.5",
          title: "text-[15px] leading-snug font-semibold text-ink",
          description: "text-[13px] leading-snug break-words text-ink-muted",
          closeButton:
            "absolute top-3 right-3 flex size-7 items-center justify-center rounded-full text-[#9b988e] transition-colors hover:bg-sage-light/20 hover:text-ink focus-visible:ring-2 focus-visible:ring-sage-light/60 focus-visible:outline-none",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
