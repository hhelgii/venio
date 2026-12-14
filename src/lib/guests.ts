import type { AttendanceStatus, Gender } from "@/generated/prisma/enums";

export const ATTENDANCE_LABELS: Record<AttendanceStatus, string> = {
  PENDING: "Очікуємо",
  CONFIRMED: "Буде",
  DECLINED: "Не буде",
};

export const GENDER_LABELS: Record<Gender, string> = {
  FEMALE: "Дорога",
  MALE: "Дорогий",
  UNSPECIFIED: "—",
};

/** Рядок гостя, що передається з сервера в таблицю (серіалізовані дати). */
export type GuestRow = {
  id: string;
  firstName: string;
  lastName: string | null;
  vocativeName: string | null;
  gender: Gender;
  attendance: AttendanceStatus;
  needsHotel: boolean | null;
  needsTransport: boolean | null;
  comment: string | null;
  group: {
    id: string;
    slug: string;
    label: string | null;
    viewedAt: string | null;
    respondedAt: string | null;
  } | null;
};

export type EditableGuestField =
  | "firstName"
  | "lastName"
  | "vocativeName"
  | "gender"
  | "attendance"
  | "needsHotel"
  | "needsTransport"
  | "comment";
