"use client";

import { useId, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { BedDouble, Bus, Check, Heart, Loader2, LockKeyhole, Pencil, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { submitRsvp } from "@/server/actions/rsvp";
import type { TemplateConfig } from "@/templates/types";

type Attendance = "CONFIRMED" | "DECLINED";

export type RsvpGuest = {
  id: string;
  name: string;
  attendance: "PENDING" | Attendance;
  needsHotel: boolean | null;
  needsTransport: boolean | null;
  comment: string | null;
};

type Answer = {
  attendance: Attendance | null;
  needsHotel: boolean;
  needsTransport: boolean;
  comment: string;
};

type RsvpFormProps = {
  slug: string | null; // null — превʼю в дашборді (форма не надсилається)
  guests: RsvpGuest[];
  responded: boolean;
  /** Термін відповіді минув: лише перегляд, без надсилання й змін */
  closed?: boolean;
  texts: TemplateConfig["texts"];
  questions: TemplateConfig["questions"];
};

const fromGuest = (g: RsvpGuest): Answer => ({
  attendance: g.attendance === "PENDING" ? null : g.attendance,
  needsHotel: g.needsHotel ?? false,
  needsTransport: g.needsTransport ?? false,
  comment: g.comment ?? "",
});

export function RsvpForm({ slug, guests, responded, closed = false, texts, questions }: RsvpFormProps) {
  const [answers, setAnswers] = useState<Record<string, Answer>>(() =>
    Object.fromEntries(guests.map((g) => [g.id, fromGuest(g)])),
  );
  const [done, setDone] = useState(responded);
  const [showMissing, setShowMissing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const single = guests.length === 1;
  const anyAttending = guests.some((g) => answers[g.id].attendance === "CONFIRMED");
  const allAnswered = guests.every((g) => answers[g.id].attendance);

  function update(id: string, patch: Partial<Answer>) {
    setError(null);
    setAnswers((prev) => ({ ...prev, [id]: { ...prev[id], ...patch } }));
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (!allAnswered) {
      setShowMissing(true);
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
        guests: guests.map((g) => {
          const a = answers[g.id];
          const attending = a.attendance === "CONFIRMED";
          return {
            id: g.id,
            attendance: a.attendance!,
            needsHotel: attending && questions.hotel.enabled && a.needsHotel,
            needsTransport: attending && questions.transport.enabled && a.needsTransport,
            comment: questions.comment.enabled ? a.comment : "",
          };
        }),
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

  // ───── Термін минув: лише перегляд ─────
  if (closed) {
    return (
      <div className="grid gap-4 rounded-3xl bg-white/80 p-5 text-center ring-1 ring-[#e3d6c3] sm:p-6" role="status">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-[#efe6d8] text-[#8a6f4e]">
          <LockKeyhole className="size-6" />
        </div>
        <p className="font-serif text-2xl font-semibold text-stone-900">{texts.closedTitle}</p>
        <p className="text-stone-600">{texts.closedNote}</p>
        {/* Показуємо збережені відповіді — зокрема внесені організаторами вручну */}
        {guests.some((g) => g.attendance !== "PENDING") ? (
          <AnswersSummary guests={guests} answers={answers} texts={texts} questions={questions} />
        ) : null}
      </div>
    );
  }

  // ───── Відповідь надіслано ─────
  if (done) {
    return (
      <div className="rounded-3xl bg-white/80 p-5 text-center ring-1 ring-[#e3d6c3] sm:p-6" role="status">
        <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-[#efe6d8] text-[#8a6f4e]">
          <Heart className="size-6" />
        </div>
        <p className="font-serif text-2xl font-semibold text-stone-900">{texts.thankYouTitle}</p>
        <p className="mt-2 text-stone-600">{anyAttending ? texts.thankYouAttending : texts.thankYouDeclined}</p>
        <div className="mt-5">
          <AnswersSummary guests={guests} answers={answers} texts={texts} questions={questions} />
        </div>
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

  // ───── Форма: окремий блок відповіді для кожного гостя ─────
  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4">
      {/* Honeypot: прихований від людей, боти заповнюють */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Не заповнюйте це поле
          <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      {guests.map((guest) => (
        <GuestAnswerCard
          key={guest.id}
          guest={guest}
          answer={answers[guest.id]}
          missing={showMissing && !answers[guest.id].attendance}
          texts={texts}
          questions={questions}
          onChange={(patch) => update(guest.id, patch)}
        />
      ))}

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

function GuestAnswerCard({
  guest,
  answer,
  missing,
  texts,
  questions,
  onChange,
}: {
  guest: RsvpGuest;
  answer: Answer;
  missing: boolean;
  texts: TemplateConfig["texts"];
  questions: TemplateConfig["questions"];
  onChange: (patch: Partial<Answer>) => void;
}) {
  const commentId = useId();
  const attending = answer.attendance === "CONFIRMED";
  const showExtras = attending && (questions.hotel.enabled || questions.transport.enabled);

  return (
    <fieldset
      aria-invalid={missing || undefined}
      className={cn(
        "grid min-w-0 gap-4 rounded-3xl bg-white/80 p-4 ring-1 ring-[#e3d6c3] sm:p-5",
        missing && "ring-2 ring-rose-300",
      )}
    >
      <Choice
        label={guest.name}
        value={answer.attendance === "CONFIRMED" ? true : answer.attendance === "DECLINED" ? false : null}
        yes={texts.attendYes}
        no={texts.attendNo}
        onChange={(v) => onChange({ attendance: v ? "CONFIRMED" : "DECLINED" })}
      />

      {showExtras ? (
        <div className="grid gap-2 min-[420px]:grid-cols-2">
          {questions.hotel.enabled ? (
            <CheckOption
              icon={<BedDouble className="size-5" />}
              label={questions.hotel.label}
              checked={answer.needsHotel}
              onChange={(needsHotel) => onChange({ needsHotel })}
            />
          ) : null}
          {questions.transport.enabled ? (
            <CheckOption
              icon={<Bus className="size-5" />}
              label={questions.transport.label}
              checked={answer.needsTransport}
              onChange={(needsTransport) => onChange({ needsTransport })}
            />
          ) : null}
        </div>
      ) : null}

      {questions.comment.enabled ? (
        <div className="grid gap-1.5">
          <label htmlFor={commentId} className="text-sm font-medium text-stone-700">
            {questions.comment.label}
          </label>
          <textarea
            id={commentId}
            value={answer.comment}
            onChange={(e) => onChange({ comment: e.target.value })}
            maxLength={1000}
            rows={2}
            placeholder={questions.comment.placeholder}
            // 16px+ шрифт: iOS не масштабує сторінку при фокусі
            className="w-full resize-y rounded-2xl border border-[#e3d6c3] bg-white px-4 py-3 text-base text-stone-800 placeholder:text-stone-400 focus:border-[#b59a76] focus:ring-2 focus:ring-[#b59a76]/30 focus:outline-none"
          />
        </div>
      ) : null}
    </fieldset>
  );
}

/** Підсумок відповідей (після надсилання і в режимі «лише перегляд»). */
function AnswersSummary({
  guests,
  answers,
  texts,
  questions,
}: {
  guests: RsvpGuest[];
  answers: Record<string, Answer>;
  texts: TemplateConfig["texts"];
  questions: TemplateConfig["questions"];
}) {
  return (
    <ul className="mx-auto grid w-full max-w-sm gap-3 text-left">
      {guests.map((g) => {
        const a = answers[g.id];
        const attending = a.attendance === "CONFIRMED";
        const extras = [
          attending && questions.hotel.enabled && a.needsHotel ? questions.hotel.label : null,
          attending && questions.transport.enabled && a.needsTransport ? questions.transport.label : null,
        ].filter(Boolean);
        return (
          <li key={g.id} className="border-b border-[#e3d6c3] pb-3 text-stone-700">
            <div className="flex items-center justify-between gap-3">
              <span className="min-w-0 truncate font-medium">{g.name}</span>
              <span
                className={cn(
                  "shrink-0 font-medium",
                  attending ? "text-emerald-700" : a.attendance === "DECLINED" ? "text-rose-700" : "text-stone-500",
                )}
              >
                {attending ? texts.attendYes : a.attendance === "DECLINED" ? texts.attendNo : "—"}
              </span>
            </div>
            {extras.length ? <p className="mt-1 text-sm text-stone-500">{extras.join(" · ")}</p> : null}
            {questions.comment.enabled && a.comment.trim() ? (
              <p className="mt-1 text-sm break-words whitespace-pre-line text-stone-500">«{a.comment.trim()}»</p>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

/** Великий чекбокс-«плитка»: уся площа натискається (≥48px). */
function CheckOption({
  icon,
  label,
  checked,
  onChange,
}: {
  icon: ReactNode;
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label
      className={cn(
        "flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border px-4 py-2 text-base transition-colors select-none",
        checked ? "border-[#8a6f4e] bg-[#f5efe6] text-stone-900" : "border-[#e3d6c3] bg-white text-stone-600 active:bg-[#f5efe6]",
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="size-5 shrink-0 accent-[#8a6f4e]"
      />
      <span className="shrink-0 text-[#8a6f4e]">{icon}</span>
      <span className="min-w-0">{label}</span>
    </label>
  );
}

/** Сегментований вибір «Так/Ні» — великі зони натискання (≥48px), семантика radiogroup. */
function Choice({
  label,
  value,
  yes,
  no,
  onChange,
}: {
  label: string;
  value: boolean | null;
  yes: string;
  no: string;
  onChange: (value: boolean) => void;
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
      <span id={id} className="font-serif text-xl font-semibold break-words text-stone-800">
        {label}
      </span>
      <div role="radiogroup" aria-labelledby={id} className="flex gap-2">
        {option(value === true, yes, <Check className="size-4" />, () => onChange(true), "border-emerald-700 bg-emerald-700 text-white")}
        {option(value === false, no, <X className="size-4" />, () => onChange(false), "border-stone-700 bg-stone-700 text-white")}
      </div>
    </div>
  );
}
