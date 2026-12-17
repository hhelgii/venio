import { TZDate } from "@date-fns/tz";
import { format } from "date-fns";
import { uk } from "date-fns/locale";

const LOCAL_INPUT_RE = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/;

/** "2027-06-12T16:00" у вказаному часовому поясі → Date (UTC-момент). */
export function localInputToDate(value: string, timeZone: string): Date | null {
  const match = LOCAL_INPUT_RE.exec(value);
  if (!match) return null;
  const [, y, m, d, h, min] = match.map(Number);
  const date = new TZDate(y, m - 1, d, h, min, timeZone);
  return Number.isNaN(date.getTime()) ? null : new Date(date.getTime());
}

/** Date → значення для <input type="datetime-local"> у часовому поясі події. */
export function dateToLocalInput(date: Date | null | undefined, timeZone: string): string {
  if (!date) return "";
  return format(new TZDate(date, timeZone), "yyyy-MM-dd'T'HH:mm");
}

/** Людський формат дати українською: "субота, 12 червня 2027 р., 16:00". */
export function formatEventDate(date: Date, timeZone: string, withTime = true) {
  const pattern = withTime ? "EEEE, d MMMM yyyy 'р.', HH:mm" : "d MMMM yyyy 'р.'";
  return format(new TZDate(date, timeZone), pattern, { locale: uk });
}

/**
 * Дата завершення після зміни початку ("yyyy-MM-ddTHH:mm"): якщо завершення порожнє
 * або раніше за початок — переносимо його на той самий день (не раніше за час початку).
 */
export function syncEnd(start: string, end: string) {
  if (!start) return end;
  const day = start.slice(0, 10);
  if (!end) {
    const evening = `${day}T23:00`;
    return evening >= start ? evening : start;
  }
  if (end < start) {
    const sameDay = `${day}${end.slice(10)}`;
    return sameDay >= start ? sameDay : start;
  }
  return end;
}
