import type { EventType } from "@/generated/prisma/enums";

/** Повний конфіг шаблону запрошення. Користувацькі зміни (Event.templateConfig) — часткові оверрайди. */
export type TemplateConfig = {
  key: string;
  name: string;
  description: string;
  texts: {
    /** Підзаголовок над назвою події, залежить від типу події */
    eyebrow: Record<EventType, string>;
    /** Текст після привітання; залежить від типу події */
    intro: Record<EventType, string>;
    detailsTitle: string;
    rsvpTitle: string;
    rsvpDescription: string;
    attendYes: string;
    attendNo: string;
    submit: string;
    thankYouTitle: string;
    thankYouAttending: string;
    thankYouDeclined: string;
    closing: string;
  };
  questions: {
    hotel: { enabled: boolean; label: string };
    transport: { enabled: boolean; label: string };
    comment: { enabled: boolean; label: string; placeholder: string };
  };
  sections: {
    calendar: boolean;
    map: boolean;
  };
};

type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K] };
export type TemplateOverrides = DeepPartial<Omit<TemplateConfig, "key" | "name" | "description">>;
