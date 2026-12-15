import { describe, expect, it } from "vitest";
import {
  addressName,
  audienceFor,
  formatGreeting,
  invitationGreeting,
  joinUkrainian,
  resolvePrefix,
  salutationOptions,
  suggestVocative,
  toneOf,
} from "./greeting";

const olena = { firstName: "Олена", vocativeName: "Олено", gender: "FEMALE" as const };
const taras = { firstName: "Тарас", vocativeName: "Тарасе", gender: "MALE" as const };
const marta = { firstName: "Марта", vocativeName: "Марто", gender: "FEMALE" as const };

describe("salutationOptions", () => {
  it("1 чоловік", () => expect(salutationOptions([taras])).toEqual(["Дорогий", "Шановний", "Любий"]));
  it("1 жінка", () => expect(salutationOptions([olena])).toEqual(["Дорога", "Шановна", "Люба"]));
  it("2+ гості", () => expect(salutationOptions([olena, taras])).toEqual(["Дорогі", "Шановні", "Любі"]));
});

describe("resolvePrefix", () => {
  it("без вибору — Дорогий / Дорога / Дорогі", () => {
    expect(resolvePrefix(null, [taras])).toBe("Дорогий");
    expect(resolvePrefix(undefined, [olena])).toBe("Дорога");
    expect(resolvePrefix("", [olena, taras])).toBe("Дорогі");
  });
  it("узгоджує збережене слово з актуальним складом гостей", () => {
    expect(resolvePrefix("Шановна", [olena, taras])).toBe("Шановні");
    expect(resolvePrefix("Люба", [taras])).toBe("Любий");
    expect(resolvePrefix("Шановні", [olena])).toBe("Шановна");
  });
  it("невідоме слово → Дорог-", () => {
    expect(resolvePrefix("Привіт", [olena])).toBe("Дорога");
    expect(toneOf("Привіт")).toBeNull();
  });
});

describe("formatGreeting", () => {
  it("1 гість", () => {
    expect(formatGreeting([olena], "Люба")).toBe("Люба Олено!");
    expect(formatGreeting([taras], "Шановний")).toBe("Шановний Тарасе!");
    expect(formatGreeting([taras])).toBe("Дорогий Тарасе!");
  });

  it("2 гості", () => {
    expect(formatGreeting([olena, taras], "Шановні")).toBe("Шановні Олено та Тарасе!");
  });

  it("3+ гості", () => {
    expect(formatGreeting([olena, taras, { ...marta, vocativeName: "Марійко" }], "Шановні")).toBe(
      "Шановні Олено, Тарасе та Марійко!",
    );
    expect(formatGreeting([olena, taras, marta])).toBe("Дорогі Олено, Тарасе та Марто!");
  });

  it("форма «ти»/«Ви» не змінює вступне слово", () => {
    expect(formatGreeting([{ ...olena, formality: "TY" }])).toBe("Дорога Олено!");
    expect(formatGreeting([{ ...olena, formality: "VY" }])).toBe("Дорога Олено!");
  });

  it("введений вручну кличний відмінок використовується як є, без змін", () => {
    expect(formatGreeting([{ ...olena, vocativeName: "Оленко" }], "Люба")).toBe("Люба Оленко!");
    expect(addressName({ firstName: "Тарас", vocativeName: "  пане Тарасе " })).toBe("пане Тарасе");
  });

  it("порожній кличний відмінок → автопідказка лише під час показу", () => {
    expect(formatGreeting([{ ...olena, vocativeName: "  " }])).toBe("Дорога Олено!");
    expect(addressName({ firstName: "Тарас", vocativeName: null, gender: "MALE" })).toBe("Тарасе");
  });

  it("порожня група", () => {
    expect(formatGreeting([])).toBe("Дорогі гості!");
  });
});

describe("invitationGreeting", () => {
  it("власне звертання має пріоритет і виводиться без змін", () => {
    expect(invitationGreeting({ customSalutation: "Дорога родино Коваленків!", salutationPrefix: "Шановні" }, [olena, taras])).toBe(
      "Дорога родино Коваленків!",
    );
  });
  it("інакше — вибране вступне слово + імена", () => {
    expect(invitationGreeting({ customSalutation: "   ", salutationPrefix: "Любі" }, [olena, taras])).toBe("Любі Олено та Тарасе!");
    expect(invitationGreeting(null, [olena, taras])).toBe("Дорогі Олено та Тарасе!");
  });
});

describe("audienceFor", () => {
  it.each([
    [[{ formality: "TY" as const }], "informal"],
    [[{ formality: "VY" as const }], "formal"],
    [[{}], "formal"],
    [[{ formality: "TY" as const }, { formality: "TY" as const }], "plural"],
    [[], "plural"],
  ])("%j → %s", (guests, expected) => {
    expect(audienceFor(guests)).toBe(expected);
  });
});

describe("joinUkrainian", () => {
  it.each([
    [[], ""],
    [["А"], "А"],
    [["А", "Б"], "А та Б"],
    [["А", "Б", "В"], "А, Б та В"],
  ])("%j → %s", (names, expected) => {
    expect(joinUkrainian(names)).toBe(expected);
  });
});

describe("suggestVocative", () => {
  it.each([
    ["Олена", "FEMALE", "Олено"],
    ["Марта", "FEMALE", "Марто"],
    ["Микола", "MALE", "Миколо"],
    ["Марія", "FEMALE", "Маріє"],
    ["Таня", "FEMALE", "Таню"],
    ["Ілля", "MALE", "Ілле"],
    ["Андрій", "MALE", "Андрію"],
    ["Сергій", "MALE", "Сергію"],
    ["Василь", "MALE", "Василю"],
    ["Петро", "MALE", "Петре"],
    ["Тарас", "MALE", "Тарасе"],
    ["Іван", "MALE", "Іване"],
    ["Олег", "MALE", "Олегу"],
    ["Марк", "MALE", "Марку"],
    ["Любов", "FEMALE", "Любов"],
    ["John", "MALE", "John"],
    ["Анна-Марія", "FEMALE", "Анна-Марія"],
  ] as const)("%s (%s) → %s", (name, gender, expected) => {
    expect(suggestVocative(name, gender)).toBe(expected);
  });
});
