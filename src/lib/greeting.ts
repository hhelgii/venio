/**
 * Формування звертань до гостей українською.
 *
 *  1 гість:  "Дорога Олено!" / "Дорогий Тарасе!" (стать не вказано → "Вітаємо, Олено!")
 *  2 гості:  "Дорогі Олено та Тарасе!"
 *  3+ гості: "Дорогі Олено, Тарасе та Марто!"
 */

export type GreetingGender = "MALE" | "FEMALE" | "UNSPECIFIED";

export type GreetingGuest = {
  firstName: string;
  vocativeName?: string | null;
  gender?: GreetingGender | null;
};

/** Ім'я для звертання: кличний відмінок, якщо вказаний, інакше ім'я. */
export function addressName(guest: GreetingGuest) {
  return (guest.vocativeName?.trim() || guest.firstName.trim()) || "";
}

/** "А", "А та Б", "А, Б та В" */
export function joinUkrainian(names: string[]) {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} та ${names[names.length - 1]}`;
}

export function salutationFor(gender: GreetingGender | null | undefined) {
  if (gender === "MALE") return "Дорогий";
  if (gender === "FEMALE") return "Дорога";
  return null;
}

export function formatGreeting(guests: GreetingGuest[]) {
  const names = guests.map(addressName).filter(Boolean);
  if (names.length === 0) return "Дорогі гості!";

  if (names.length === 1) {
    const salutation = salutationFor(guests[0].gender);
    return salutation ? `${salutation} ${names[0]}!` : `Вітаємо, ${names[0]}!`;
  }

  return `Дорогі ${joinUkrainian(names)}!`;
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
 * Це лише автозаповнення — організатор завжди може виправити значення в таблиці.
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
