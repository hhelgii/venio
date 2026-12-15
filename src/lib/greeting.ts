/**
 * Формування звертань до гостей українською.
 *
 * Ім'я для звертання — РІВНО те, що організатор ввів у полі «Кличний відмінок»
 * (vocativeName). У БД нічого автоматично не записується; лише якщо поле порожнє,
 * під час показу використовується підказка suggestVocative().
 *
 * Вступне слово (InvitationGroup.salutationPrefix) обирає організатор зі списку,
 * що залежить від кількості гостей і статі:
 *   1 чоловік: Дорогий / Шановний / Любий
 *   1 жінка:   Дорога / Шановна / Люба
 *   2+ гості:  Дорогі / Шановні / Любі
 * Без вибору — «Дорогий / Дорога / Дорогі».
 *
 *  "Люба Олено!"  ·  "Шановні Олено та Тарасе!"  ·  "Дорогі Олено, Тарасе та Марто!"
 *  Власне звертання (customSalutation) має пріоритет над усім цим.
 */

export type GreetingGender = "MALE" | "FEMALE";
export type GreetingFormality = "TY" | "VY";

/** Кому адресовано текст запрошення: одному на «ти», одному на «Ви» або кільком. */
export type Audience = "informal" | "formal" | "plural";

export type GreetingGuest = {
  firstName: string;
  vocativeName?: string | null;
  gender?: GreetingGender | null;
  formality?: GreetingFormality | null;
};

/** Варіанти вступного слова: тон → форма для чоловіка, жінки, кількох гостей. */
export const SALUTATION_TONES = {
  DEAR: { MALE: "Дорогий", FEMALE: "Дорога", PLURAL: "Дорогі" },
  RESPECTED: { MALE: "Шановний", FEMALE: "Шановна", PLURAL: "Шановні" },
  BELOVED: { MALE: "Любий", FEMALE: "Люба", PLURAL: "Любі" },
} as const;

export type SalutationTone = keyof typeof SALUTATION_TONES;
type Form = "MALE" | "FEMALE" | "PLURAL";

/** Усі допустимі вступні слова (для валідації на сервері). */
export const ALL_SALUTATION_PREFIXES: string[] = Object.values(SALUTATION_TONES).flatMap((t) => Object.values(t));

/** Граматична форма для складу гостей: один чоловік, одна жінка чи кілька. */
function formFor(guests: Pick<GreetingGuest, "gender">[]): Form {
  if (guests.length !== 1) return "PLURAL";
  return guests[0].gender === "MALE" ? "MALE" : "FEMALE";
}

/** Тон, до якого належить слово ("Шановна" → RESPECTED); невідоме → null. */
export function toneOf(prefix: string | null | undefined): SalutationTone | null {
  if (!prefix) return null;
  for (const [tone, forms] of Object.entries(SALUTATION_TONES)) {
    if (Object.values(forms).includes(prefix as never)) return tone as SalutationTone;
  }
  return null;
}

/** Варіанти для випадаючого списку «Звертання» — під кількість і стать гостей. */
export function salutationOptions(guests: Pick<GreetingGuest, "gender">[]): string[] {
  const form = formFor(guests);
  return Object.values(SALUTATION_TONES).map((t) => t[form]);
}

/**
 * Вступне слово для складу гостей. Збережене слово узгоджується з актуальним складом
 * (якщо в групу додали гостя чи змінили стать: "Шановна" → "Шановні"/"Шановний").
 * Без вибору — "Дорогий / Дорога / Дорогі".
 */
export function resolvePrefix(prefix: string | null | undefined, guests: Pick<GreetingGuest, "gender">[]) {
  return SALUTATION_TONES[toneOf(prefix) ?? "DEAR"][formFor(guests)];
}

/** Ім'я для звертання: введений вручну кличний відмінок; якщо порожній — автопідказка. */
export function addressName(guest: GreetingGuest) {
  return guest.vocativeName?.trim() || suggestVocative(guest.firstName, guest.gender ?? undefined);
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

/** "[Вступне слово] [імена в кличному відмінку]!" */
export function formatGreeting(guests: GreetingGuest[], prefix?: string | null) {
  const names = guests.map(addressName).filter(Boolean);
  if (names.length === 0) return "Дорогі гості!";
  return `${resolvePrefix(prefix, guests)} ${joinUkrainian(names)}!`;
}

/** Привітання запрошення: власне звертання (якщо задане) або вступне слово + імена. */
export function invitationGreeting(
  group: { customSalutation?: string | null; salutationPrefix?: string | null } | null | undefined,
  guests: GreetingGuest[],
) {
  return group?.customSalutation?.trim() || formatGreeting(guests, group?.salutationPrefix);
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
export function suggestVocative(firstName: string, gender?: GreetingGender) {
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
