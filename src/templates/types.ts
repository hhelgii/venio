import type { EventType } from "@/generated/prisma/enums";

/** Тексти, що залежать від того, як звертаємося: до кількох гостей, одного на «Ви» чи на «ти». */
export type AudienceTexts = {
  /** Текст після привітання; залежить від типу події */
  intro: Record<EventType, string>;
  rsvpTitle: string;
  rsvpDescription: string;
  thankYouAttending: string;
  thankYouDeclined: string;
  /** Пояснення, коли термін відповіді минув */
  closedNote: string;
};

/** Повний конфіг шаблону запрошення. Користувацькі зміни (Event.templateConfig) — часткові оверрайди. */
export type TemplateConfig = {
  key: string;
  name: string;
  description: string;
  /** Базові тексти; поля AudienceTexts тут — для кількох гостей (звертання «ви») */
  texts: AudienceTexts & {
    /** Підзаголовок над назвою події, залежить від типу події */
    eyebrow: Record<EventType, string>;
    detailsTitle: string;
    attendYes: string;
    attendNo: string;
    submit: string;
    thankYouTitle: string;
    closedTitle: string;
    closing: string;
  };
  /** Варіанти текстів для одиночних запрошень: formal — на «Ви», informal — на «ти» */
  audienceTexts: {
    formal: AudienceTexts;
    informal: AudienceTexts;
  };
  questions: {
    /** Підписи чекбоксів — однакові для кожного гостя */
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
