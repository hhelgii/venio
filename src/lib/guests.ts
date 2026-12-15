import type { AttendanceStatus, Formality, Gender } from "@/generated/prisma/enums";

export const ATTENDANCE_LABELS: Record<AttendanceStatus, string> = {
  PENDING: "Очікуємо",
  CONFIRMED: "Буде",
  DECLINED: "Не буде",
};

/** Стать визначає форму звертання: Дорогий / Шановний / Любий чи Дорога / Шановна / Люба. */
export const GENDER_LABELS: Record<Gender, string> = {
  MALE: "Чоловіча",
  FEMALE: "Жіноча",
};

/** Форма звертання — діє для запрошень на одного гостя. */
export const FORMALITY_LABELS: Record<Formality, string> = {
  VY: "На «Ви»",
  TY: "На «ти»",
};

/** Рядок гостя, що передається з сервера в таблицю (серіалізовані дати). */
export type GuestRow = {
  id: string;
  firstName: string;
  lastName: string | null;
  vocativeName: string | null;
  gender: Gender;
  formality: Formality;
  attendance: AttendanceStatus;
  needsHotel: boolean | null;
  needsTransport: boolean | null;
  comment: string | null;
  group: {
    id: string;
    slug: string;
    salutationPrefix: string | null;
    customSalutation: string | null;
    /** Власний дедлайн запрошення (ISO) або null — тоді діє дедлайн події */
    expiresAt: string | null;
    viewedAt: string | null;
    respondedAt: string | null;
  } | null;
};

export type EditableGuestField =
  | "firstName"
  | "lastName"
  | "vocativeName"
  | "gender"
  | "formality"
  | "attendance"
  | "needsHotel"
  | "needsTransport"
  | "comment";
