import { describe, expect, it } from "vitest";
import { configForAudience, resolveTemplate } from "./registry";

describe("resolveTemplate", () => {
  it("повертає класичний шаблон за замовчуванням", () => {
    expect(resolveTemplate("unknown").key).toBe("classic");
  });

  it("застосовує часткові оверрайди", () => {
    const config = resolveTemplate("classic", {
      texts: { rsvpTitle: "Ви прийдете?" },
      questions: { hotel: { enabled: false } },
    });
    expect(config.texts.rsvpTitle).toBe("Ви прийдете?");
    expect(config.texts.submit).toBe("Надіслати відповідь");
    expect(config.questions.hotel).toEqual({ enabled: false, label: "Потрібен готель" });
  });

  it("ігнорує невідомі ключі та неправильні типи", () => {
    const config = resolveTemplate("classic", {
      key: "hacked",
      texts: { rsvpTitle: 42, evil: "x" },
      questions: { transport: { enabled: "yes" } },
    });
    expect(config.key).toBe("classic");
    expect(config.texts.rsvpTitle).toBe("Чи будете ви з нами?");
    expect("evil" in config.texts).toBe(false);
    expect(config.questions.transport.enabled).toBe(true);
  });
});

describe("configForAudience", () => {
  const base = resolveTemplate("classic");

  it("кілька гостей — базові тексти на «ви»", () => {
    expect(configForAudience(base, "plural").texts.rsvpTitle).toBe("Чи будете ви з нами?");
  });

  it("один гість на «Ви» — з великої літери", () => {
    const texts = configForAudience(base, "formal").texts;
    expect(texts.rsvpTitle).toBe("Чи будете Ви з нами?");
    expect(texts.intro.WEDDING).toContain("запрошуємо Вас");
    expect(texts.submit).toBe(base.texts.submit);
  });

  it("один гість на «ти»", () => {
    const texts = configForAudience(base, "informal").texts;
    expect(texts.rsvpTitle).toBe("Чи будеш ти з нами?");
    expect(texts.intro.PARTY).toContain("на тебе");
  });

  it("оверрайди користувача для варіантів звертання теж застосовуються", () => {
    const config = resolveTemplate("classic", { audienceTexts: { informal: { rsvpTitle: "Прийдеш?" } } });
    expect(configForAudience(config, "informal").texts.rsvpTitle).toBe("Прийдеш?");
  });
});
