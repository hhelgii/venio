/**
 * Формування звертань до гостей українською.
 *
 * Ім'я для звертання — РІВНО те, що організатор ввів у полі «Кличний відмінок»
 * (vocativeName) у таблиці гостей. У БД нічого автоматично не записується;
 * лише якщо поле порожнє, під час показу використовується підказка suggestVocative().
 *
 *  1 гість, «ти»:  "Дорога Олено!" / "Дорогий Тарасе!"   (стать не вказано → "Привіт, Олено!")
 *  1 гість, «Ви»:  "Шановна Олено!" / "Шановний Тарасе!" (стать не вказано → "Вітаємо, Олено!")
 *  2 гості:        "Дорогі Олено та Тарасе!"
 *  3+ гості:       "Дорогі Олено, Тарасе та Марто!"
 *  Власне звертання запрошення (customSalutation) має пріоритет над усім цим.
 */

export type GreetingGender = "MALE" | "FEMALE" | "UNSPECIFIED";
export type GreetingFormality = "TY" | "VY";

/** Кому адресовано текст запрошення: одному на «ти», одному на «Ви» або кільком. */
export type Audience = "informal" | "formal" | "plural";

export type GreetingGuest = {
  firstName: string;
  vocativeName?: string | null;
  gender?: GreetingGender | null;
  formality?: GreetingFormality | null;
};

/** Ім'я для звертання: введений вручну кличний відмінок; якщо порожній — автопідказка. */
export function addressName(guest: GreetingGuest) {
  return guest.vocativeName?.trim() || suggestVocative(guest.firstName, guest.gender ?? "UNSPECIFIED");
}

/** "А", "А та Б", "А, Б та В" */
export function joinUkrainian(names: string[]) {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} та ${names[names.length - 1]}`;
}

export function audienceFor(guests: Pick<GreetingGuest, "formality">[]): Audience {
  if (guests.length !== 1) return "plural";
  return guests[0].formality === "TY" ? "informal" : "formal";
}

export function salutationFor(gender: GreetingGender | null | undefined, formality: GreetingFormality | null | undefined = "VY") {
  const informal = formality === "TY";
  if (gender === "MALE") return informal ? "Дорогий" : "Шановний";
  if (gender === "FEMALE") return informal ? "Дорога" : "Шановна";
  return null;
}

export function formatGreeting(guests: GreetingGuest[]) {
  const names = guests.map(addressName).filter(Boolean);
  if (names.length === 0) return "Дорогі гості!";

  if (names.length === 1) {
    const { gender, formality } = guests[0];
    const salutation = salutationFor(gender, formality);
    if (salutation) return `${salutation} ${names[0]}!`;
    return formality === "TY" ? `Привіт, ${names[0]}!` : `Вітаємо, ${names[0]}!`;
  }

  return `Дорогі ${joinUkrainian(names)}!`;
}

/** Привітання запрошення: власне звертання (якщо задане) або згенероване з імен гостей. */
export function invitationGreeting(customSalutation: string | null | undefined, guests: GreetingGuest[]) {
  return customSalutation?.trim() || formatGreeting(guests);
}

// ───────────── Підказка кличного відмінка ─────────────

const VOWELS = "аеєиіїоуюя";
const GUTTURALS = "гґкх";

function matchCase(source: string, result: string) {
  return source === source.toUpperCase() && source.length > 1 ? result.toUpperCase() : result;
}

/**
 * Евристична підказка кличного відмінка для українських імен
 * (Олена → Олено, Тарас → Тарасе, Андрій → Андрію, Марія → Маріє, Петро → Петре).
 * Використовується лише під час показу, коли поле «Кличний відмінок» порожнє,
 * і як підказка-плейсхолдер у таблиці. У БД не записується.
 */
export function suggestVocative(firstName: string, gender: GreetingGender = "UNSPECIFIED") {
  const name = firstName.trim();
  if (name.length < 2 || /\s|-/.test(name) || !/^[\p{Script=Cyrillic}'ʼ’]+$/u.test(name)) return name;

  const lower = name.toLowerCase();
  const last = lower.at(-1)!;
  const prev = lower.at(-2)!;
  const stem = name.slice(0, -1);

  let result = name;

  if (last === "а") {
    result = stem + "о"; // Олена → Олено, Микола → Миколо
  } else if (last === "я") {
    // Марія → Маріє; Таня → Таню; Ілля → Ілле
    if (lower === "ілля") result = stem + "е";
    else result = stem + (VOWELS.includes(prev) ? "є" : "ю");
  } else if (last === "й") {
    result = stem + "ю"; // Андрій → Андрію, Сергій → Сергію
  } else if (last === "ь") {
    result = stem + "ю"; // Василь → Василю
  } else if (last === "о" && gender !== "FEMALE") {
    result = stem + "е"; // Петро → Петре, Павло → Павле
  } else if (!VOWELS.includes(last) && gender !== "FEMALE") {
    // Тарас → Тарасе, Олег → Олегу, Ігор → Ігоре
    result = name + (GUTTURALS.includes(last) ? "у" : "е");
  }

  return matchCase(name, result);
}
