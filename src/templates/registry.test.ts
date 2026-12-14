import { describe, expect, it } from "vitest";
import { resolveTemplate } from "./registry";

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
    expect(config.questions.hotel).toEqual({ enabled: false, label: "Чи потрібен вам готель?" });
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
