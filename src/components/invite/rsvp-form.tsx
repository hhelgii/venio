"use client";

import { useId, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { Check, Heart, Loader2, Pencil, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { submitRsvp } from "@/server/actions/rsvp";
import type { TemplateConfig } from "@/templates/types";

type Attendance = "CONFIRMED" | "DECLINED";

export type RsvpGuest = {
  id: string;
  name: string;
  attendance: "PENDING" | Attendance;
};

type RsvpFormProps = {
  slug: string | null; // null — превʼю в дашборді (форма не надсилається)
  guests: RsvpGuest[];
  initial: {
    responded: boolean;
    needsHotel: boolean | null;
    needsTransport: boolean | null;
    comment: string | null;
  };
  texts: TemplateConfig["texts"];
  questions: TemplateConfig["questions"];
};

export function RsvpForm({ slug, guests, initial, texts, questions }: RsvpFormProps) {
  const [answers, setAnswers] = useState<Record<string, Attendance | null>>(() =>
    Object.fromEntries(guests.map((g) => [g.id, g.attendance === "PENDING" ? null : g.attendance])),
  );
  const [needsHotel, setNeedsHotel] = useState(initial.needsHotel);
  const [needsTransport, setNeedsTransport] = useState(initial.needsTransport);
  const [comment, setComment] = useState(initial.comment ?? "");
  const [done, setDone] = useState(initial.responded);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const anyAttending = Object.values(answers).includes("CONFIRMED");
  const allAnswered = guests.every((g) => answers[g.id]);
  const single = guests.length === 1;

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (!allAnswered) {
      setError(single ? "Будь ласка, оберіть відповідь." : "Будь ласка, дайте відповідь за кожного гостя.");
      return;
    }
    if (!slug) {
      setDone(true); // превʼю
      return;
    }
    const website = String(new FormData(event.currentTarget).get("website") ?? "");
    startTransition(async () => {
      const result = await submitRsvp(slug, {
        guests: guests.map((g) => ({ id: g.id, attendance: answers[g.id]! })),
        needsHotel: anyAttending && questions.hotel.enabled ? needsHotel : null,
        needsTransport: anyAttending && questions.transport.enabled ? needsTransport : null,
        comment: questions.comment.enabled ? comment : "",
        website,
      });
      if (result.ok) {
        setDone(true);
        document.getElementById("rsvp-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        setError(result.error);
      }
    });
  }

  if (done) {
    return (
      <div className="rounded-3xl bg-white/80 p-6 text-center ring-1 ring-[#e3d6c3]" role="status">
        <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-[#efe6d8] text-[#8a6f4e]">
          <Heart className="size-6" />
        </div>
        <p className="font-serif text-2xl font-semibold text-stone-900">{texts.thankYouTitle}</p>
        <p className="mt-2 text-stone-600">{anyAttending ? texts.thankYouAttending : texts.thankYouDeclined}</p>
        <ul className="mx-auto mt-5 grid max-w-xs gap-2 text-left">
          {guests.map((g) => (
            <li key={g.id} className="flex items-center justify-between gap-3 border-b border-[#e3d6c3] pb-2 text-stone-700">
              <span className="truncate">{g.name}</span>
              <span className={cn("shrink-0 font-medium", answers[g.id] === "CONFIRMED" ? "text-emerald-700" : "text-rose-700")}>
                {answers[g.id] === "CONFIRMED" ? texts.attendYes : texts.attendNo}
              </span>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() => setDone(false)}
          className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full px-5 text-sm font-medium text-[#6f5638] underline-offset-4 active:bg-[#efe6d8]"
        >
          <Pencil className="size-4" />
          Змінити відповідь
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5 rounded-3xl bg-white/80 p-4 ring-1 ring-[#e3d6c3] sm:p-6">
      {/* Honeypot: прихований від людей, боти заповнюють */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Не заповнюйте це поле
          <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      <div className="grid gap-4">
        {guests.map((guest) => (
          <Choice
            key={guest.id}
            label={guest.name}
            value={answers[guest.id] === "CONFIRMED" ? true : answers[guest.id] === "DECLINED" ? false : null}
            yes={texts.attendYes}
            no={texts.attendNo}
            onChange={(v) => {
              setError(null);
              setAnswers((prev) => ({ ...prev, [guest.id]: v ? "CONFIRMED" : "DECLINED" }));
            }}
            large
          />
        ))}
      </div>

      {anyAttending && (questions.hotel.enabled || questions.transport.enabled) ? (
        <div className="grid gap-4 border-t border-[#e3d6c3] pt-5">
          {questions.hotel.enabled ? (
            <Choice label={questions.hotel.label} value={needsHotel} yes="Так" no="Ні" onChange={setNeedsHotel} />
          ) : null}
          {questions.transport.enabled ? (
            <Choice label={questions.transport.label} value={needsTransport} yes="Так" no="Ні" onChange={setNeedsTransport} />
          ) : null}
        </div>
      ) : null}

      {questions.comment.enabled ? (
        <Field label={questions.comment.label}>
          {(id) => (
            <textarea
              id={id}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              maxLength={1000}
              rows={3}
              placeholder={questions.comment.placeholder}
              // 16px+ шрифт: iOS не масштабує сторінку при фокусі
              className="w-full resize-y rounded-2xl border border-[#e3d6c3] bg-white px-4 py-3 text-base text-stone-800 placeholder:text-stone-400 focus:border-[#b59a76] focus:ring-2 focus:ring-[#b59a76]/30 focus:outline-none"
            />
          )}
        </Field>
      ) : null}

      {error ? (
        <p role="alert" className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-stone-900 px-6 text-base font-medium text-white transition-opacity active:opacity-80 disabled:opacity-60"
      >
        {pending ? <Loader2 className="size-5 animate-spin" /> : null}
        {texts.submit}
      </button>
    </form>
  );
}

function Field({ label, children }: { label: string; children: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="text-sm font-medium text-stone-700">
        {label}
      </label>
      {children(id)}
    </div>
  );
}

/** Сегментований вибір «Так/Ні» — великі зони натискання (≥48px), семантика radiogroup. */
function Choice({
  label,
  value,
  yes,
  no,
  onChange,
  large = false,
}: {
  label: string;
  value: boolean | null;
  yes: string;
  no: string;
  onChange: (value: boolean) => void;
  large?: boolean;
}) {
  const id = useId();
  const option = (checked: boolean, text: string, icon: ReactNode, onSelect: () => void, tone: string) => (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      onClick={onSelect}
      className={cn(
        "inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full border px-4 text-base font-medium transition-colors",
        checked ? tone : "border-[#e3d6c3] bg-white text-stone-600 active:bg-[#f5efe6]",
      )}
    >
      {checked ? icon : null}
      {text}
    </button>
  );

  return (
    <div className="grid gap-2">
      <span id={id} className={cn("text-stone-800", large ? "font-serif text-xl font-semibold" : "text-sm font-medium")}>
        {label}
      </span>
      <div role="radiogroup" aria-labelledby={id} className="flex gap-2">
        {option(value === true, yes, <Check className="size-4" />, () => onChange(true), "border-emerald-700 bg-emerald-700 text-white")}
        {option(value === false, no, <X className="size-4" />, () => onChange(false), "border-stone-700 bg-stone-700 text-white")}
      </div>
    </div>
  );
}
