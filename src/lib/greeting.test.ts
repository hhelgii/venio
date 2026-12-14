import { describe, expect, it } from "vitest";
import { formatGreeting, joinUkrainian, suggestVocative } from "./greeting";

describe("formatGreeting", () => {
  it("1 гостя жіночого роду", () => {
    expect(formatGreeting([{ firstName: "Олена", vocativeName: "Олено", gender: "FEMALE" }])).toBe("Дорога Олено!");
  });

  it("1 гостя чоловічого роду", () => {
    expect(formatGreeting([{ firstName: "Тарас", vocativeName: "Тарасе", gender: "MALE" }])).toBe("Дорогий Тарасе!");
  });

  it("1 гість без статі — нейтральне звертання", () => {
    expect(formatGreeting([{ firstName: "Саша", vocativeName: "Сашо", gender: "UNSPECIFIED" }])).toBe("Вітаємо, Сашо!");
  });

  it("2 гості", () => {
    expect(
      formatGreeting([
        { firstName: "Олена", vocativeName: "Олено", gender: "FEMALE" },
        { firstName: "Тарас", vocativeName: "Тарасе", gender: "MALE" },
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

  it("fallback на firstName, якщо кличного відмінка немає", () => {
    expect(formatGreeting([{ firstName: "Олена", vocativeName: "  ", gender: "FEMALE" }])).toBe("Дорога Олена!");
  });

  it("порожня група", () => {
    expect(formatGreeting([])).toBe("Дорогі гості!");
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
