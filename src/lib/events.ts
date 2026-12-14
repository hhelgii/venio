import type { EventType } from "@/generated/prisma/enums";

export const EVENT_TYPE_LABELS: Record<EventType, string> = {
  WEDDING: "Весілля",
  BIRTHDAY: "День народження",
  ANNIVERSARY: "Ювілей",
  PARTY: "Вечірка",
  CORPORATE: "Корпоратив",
  OTHER: "Інша подія",
};

export const EVENT_TYPES = Object.keys(EVENT_TYPE_LABELS) as EventType[];

export const TIMEZONES: { value: string; label: string }[] = [
  { value: "Europe/Kyiv", label: "Київ (UTC+2/+3)" },
  { value: "Europe/Warsaw", label: "Варшава (UTC+1/+2)" },
  { value: "Europe/Berlin", label: "Берлін (UTC+1/+2)" },
  { value: "Europe/Prague", label: "Прага (UTC+1/+2)" },
  { value: "Europe/London", label: "Лондон (UTC+0/+1)" },
  { value: "Europe/Lisbon", label: "Лісабон (UTC+0/+1)" },
  { value: "America/New_York", label: "Нью-Йорк (UTC−5/−4)" },
  { value: "America/Toronto", label: "Торонто (UTC−5/−4)" },
  { value: "UTC", label: "UTC" },
];

export const DEFAULT_TIMEZONE = "Europe/Kyiv";

export const MEMBER_ROLE_LABELS = {
  OWNER: "Власник",
  CO_HOST: "Співорганізатор",
  VIEWER: "Перегляд",
} as const;
