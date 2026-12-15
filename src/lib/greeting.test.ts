import { describe, expect, it } from "vitest";
import { addressName, audienceFor, formatGreeting, invitationGreeting, joinUkrainian, suggestVocative } from "./greeting";

describe("formatGreeting", () => {
  it("1 гостя на «ти», жіночий рід", () => {
    expect(formatGreeting([{ firstName: "Олена", vocativeName: "Олено", gender: "FEMALE", formality: "TY" }])).toBe("Дорога Олено!");
  });

  it("1 гостя на «ти», чоловічий рід", () => {
    expect(formatGreeting([{ firstName: "Тарас", vocativeName: "Тарасе", gender: "MALE", formality: "TY" }])).toBe("Дорогий Тарасе!");
  });

  it("1 гостя на «Ви» (за замовчуванням)", () => {
    expect(formatGreeting([{ firstName: "Олена", vocativeName: "Олено", gender: "FEMALE", formality: "VY" }])).toBe("Шановна Олено!");
    expect(formatGreeting([{ firstName: "Тарас", vocativeName: "Тарасе", gender: "MALE" }])).toBe("Шановний Тарасе!");
  });

  it("1 гість без статі — нейтральне звертання", () => {
    expect(formatGreeting([{ firstName: "Саша", vocativeName: "Сашо", formality: "VY" }])).toBe("Вітаємо, Сашо!");
    expect(formatGreeting([{ firstName: "Саша", vocativeName: "Сашо", formality: "TY" }])).toBe("Привіт, Сашо!");
  });

  it("2 гості — «Дорогі», форма звертання не впливає", () => {
    expect(
      formatGreeting([
        { firstName: "Олена", vocativeName: "Олено", gender: "FEMALE", formality: "VY" },
        { firstName: "Тарас", vocativeName: "Тарасе", gender: "MALE", formality: "TY" },
      ]),
    ).toBe("Дорогі Олено та Тарасе!");
  });

  it("3+ гості", () => {
    expect(
      formatGreeting([
        { firstName: "Олена", vocativeName: "Олено" },
        { firstName: "Тарас", vocativeName: "Тарасе" },
        { firstName: "Марта", vocativeName: "Марто" },
        { firstName: "Іван", vocativeName: "Іване" },
      ]),
    ).toBe("Дорогі Олено, Тарасе, Марто та Іване!");
  });

  it("введений вручну кличний відмінок використовується як є, без змін", () => {
    expect(formatGreeting([{ firstName: "Олена", vocativeName: "Оленко", gender: "FEMALE", formality: "TY" }])).toBe("Дорога Оленко!");
    expect(addressName({ firstName: "Тарас", vocativeName: "  пане Тарасе " })).toBe("пане Тарасе");
  });

  it("порожній кличний відмінок → автопідказка лише під час показу", () => {
    expect(formatGreeting([{ firstName: "Олена", vocativeName: "  ", gender: "FEMALE", formality: "TY" }])).toBe("Дорога Олено!");
    expect(addressName({ firstName: "Тарас", vocativeName: null, gender: "MALE" })).toBe("Тарасе");
  });

  it("порожня група", () => {
    expect(formatGreeting([])).toBe("Дорогі гості!");
  });
});

describe("invitationGreeting", () => {
  const guests = [
    { firstName: "Олена", vocativeName: "Олено" },
    { firstName: "Тарас", vocativeName: "Тарасе" },
  ];
  it("власне звертання має пріоритет", () => {
    expect(invitationGreeting("Дорога родино Коваленків!", guests)).toBe("Дорога родино Коваленків!");
  });
  it("порожнє власне звертання → з імен", () => {
    expect(invitationGreeting("   ", guests)).toBe("Дорогі Олено та Тарасе!");
    expect(invitationGreeting(null, guests)).toBe("Дорогі Олено та Тарасе!");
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
