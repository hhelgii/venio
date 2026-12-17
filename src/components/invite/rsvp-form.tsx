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
            // «Не зможу»: коментар не показується й не надсилається
            comment: questions.comment.enabled && attending ? a.comment : "",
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
      <div className="grid gap-4 rounded-3xl bg-[#fefcfa]/80 p-5 text-center ring-1 ring-[#778c64]/20 sm:p-6" role="status">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-[#b3c395]/15 text-[#8a6f4e]">
          <LockKeyhole className="size-6" />
        </div>
        <p className="font-serif text-2xl font-semibold text-[#2e322a]">{texts.closedTitle}</p>
        <p className="text-[#74766c]">{texts.closedNote}</p>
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
      <div className="rounded-3xl bg-[#fefcfa]/80 p-5 text-center ring-1 ring-[#778c64]/20 sm:p-6" role="status">
        <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-[#b3c395]/15 text-[#8a6f4e]">
          <Heart className="size-6" />
        </div>
        <p className="font-serif text-2xl font-semibold text-[#2e322a]">{texts.thankYouTitle}</p>
        <p className="mt-2 text-[#74766c]">{anyAttending ? texts.thankYouAttending : texts.thankYouDeclined}</p>
        <div className="mt-5">
          <AnswersSummary guests={guests} answers={answers} texts={texts} questions={questions} />
        </div>
        <button
          type="button"
          onClick={() => setDone(false)}
          className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full px-5 text-sm font-medium text-[#6f5638] underline-offset-4 active:bg-[#b3c395]/15"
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
        <p role="alert" className="rounded-2xl bg-[#efcfd3]/50 px-4 py-3 text-sm text-[#6e343c]">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-[#778c64] px-6 text-base font-medium text-[#fcfaf7] hover:bg-[#778c64]/90 transition-opacity active:opacity-80 disabled:opacity-60"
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
  const declined = answer.attendance === "DECLINED";
  const showExtras = attending && (questions.hotel.enabled || questions.transport.enabled);
  const showComment = questions.comment.enabled && !declined;

  return (
    <fieldset
      aria-invalid={missing || undefined}
      className={cn(
        // @container: розкладка залежить від ширини картки (і в прев'ю-«телефоні» шаблонів)
        "@container grid w-full min-w-0 gap-4 rounded-3xl bg-[#fefcfa]/80 p-4 ring-1 ring-[#778c64]/20 sm:p-5",
        missing && "ring-2 ring-[#ddaeb4]",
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
        <div className="grid min-w-0 grid-cols-1 gap-2 @[26rem]:grid-cols-2">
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

      {showComment ? (
        <div className="grid gap-1.5">
          <label htmlFor={commentId} className="text-sm font-medium text-[#4a4d44]">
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
            className="w-full resize-y rounded-2xl border border-[#778c64]/30 bg-[#fefcfa] px-4 py-3 text-base text-[#2e322a] placeholder:text-[#a9a79c] transition-colors focus:border-[#ddaeb4] focus:outline-none"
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
          <li key={g.id} className="border-b border-[#778c64]/20 pb-3 text-[#4a4d44]">
            <div className="flex items-center justify-between gap-3">
              <span className="min-w-0 truncate font-medium">{g.name}</span>
              <span
                className={cn(
                  "shrink-0 font-medium",
                  attending ? "text-[#5c6f4b]" : a.attendance === "DECLINED" ? "text-[#784950]" : "text-[#8a8b80]",
                )}
              >
                {attending ? texts.attendYes : a.attendance === "DECLINED" ? texts.attendNo : "—"}
              </span>
            </div>
            {extras.length ? <p className="mt-1 text-sm text-[#8a8b80]">{extras.join(" · ")}</p> : null}
            {questions.comment.enabled && a.attendance !== "DECLINED" && a.comment.trim() ? (
              <p className="mt-1 text-sm break-words whitespace-pre-line text-[#8a8b80]">«{a.comment.trim()}»</p>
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
        "flex min-h-12 w-full min-w-0 cursor-pointer items-center gap-3 rounded-2xl border px-4 py-2 text-base transition-colors select-none",
        checked ? "border-[#778c64] bg-[#b3c395]/20 text-[#2e322a]" : "border-[#778c64]/20 bg-[#fefcfa] text-[#74766c] active:bg-[#b3c395]/15",
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="size-5 shrink-0 accent-[#778c64]"
      />
      <span className="shrink-0 text-[#8a6f4e]">{icon}</span>
      <span className="min-w-0 flex-1 leading-snug break-words">{label}</span>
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
        "inline-flex min-h-12 w-full min-w-0 items-center justify-center gap-1.5 rounded-full border px-3 text-base font-medium whitespace-nowrap transition-colors",
        checked ? tone : "border-[#778c64]/20 bg-[#fefcfa] text-[#74766c] active:bg-[#b3c395]/15",
      )}
    >
      {checked ? <span className="shrink-0">{icon}</span> : null}
      <span className="min-w-0 truncate">{text}</span>
    </button>
  );

  return (
    <div className="@container grid min-w-0 gap-2">
      <span id={id} className="font-serif text-xl font-semibold break-words text-[#2e322a]">
        {label}
      </span>
      {/* Дві рівні колонки; на дуже вузькій картці — одна */}
      <div role="radiogroup" aria-labelledby={id} className="grid grid-cols-1 gap-2 @[12rem]:grid-cols-2">
        {option(value === true, yes, <Check className="size-4" />, () => onChange(true), "border-[#778c64] bg-[#778c64] text-[#fcfaf7]")}
        {option(value === false, no, <X className="size-4" />, () => onChange(false), "border-[#ddaeb4] bg-[#ddaeb4] text-[#4f2f35]")}
      </div>
    </div>
  );
}
