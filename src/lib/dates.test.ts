import { describe, expect, it } from "vitest";
import { syncEnd } from "./dates";
import { eventFormSchema } from "./validations/event";

describe("syncEnd — автопідстановка дати завершення", () => {
  it("порожнє завершення → той самий день о 23:00", () => {
    expect(syncEnd("2027-06-12T16:00", "")).toBe("2027-06-12T23:00");
  });
  it("пізній початок (після 23:00) → завершення дорівнює початку", () => {
    expect(syncEnd("2027-06-12T23:30", "")).toBe("2027-06-12T23:30");
  });
  it("завершення раніше за початок → переноситься на день початку зі своїм часом", () => {
    expect(syncEnd("2027-06-20T16:00", "2027-06-12T22:00")).toBe("2027-06-20T22:00");
  });
  it("якщо і того ж дня час раніший — завершення = початок", () => {
    expect(syncEnd("2027-06-20T16:00", "2027-06-12T10:00")).toBe("2027-06-20T16:00");
  });
  it("коректне завершення не змінюється", () => {
    expect(syncEnd("2027-06-12T16:00", "2027-06-13T02:00")).toBe("2027-06-13T02:00");
  });
  it("без початку нічого не змінюється", () => {
    expect(syncEnd("", "2027-06-13T02:00")).toBe("2027-06-13T02:00");
  });
});

describe("eventFormSchema — діапазон дат події", () => {
  const base = {
    title: "Весілля",
    type: "WEDDING",
    description: "",
    timezone: "Europe/Kyiv",
    rsvpDeadline: "",
    locationName: "",
    locationAddress: "",
    locationUrl: "",
  };
  it("відхиляє завершення раніше за початок з українським повідомленням", () => {
    const result = eventFormSchema.safeParse({ ...base, startsAt: "2027-06-12T16:00", endsAt: "2027-06-12T15:59" });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]).toMatchObject({
      path: ["endsAt"],
      message: "Завершення не може бути раніше за початок події",
    });
  });
  it("дозволяє завершення в той самий момент або пізніше", () => {
    expect(eventFormSchema.safeParse({ ...base, startsAt: "2027-06-12T16:00", endsAt: "2027-06-12T16:00" }).success).toBe(true);
    expect(eventFormSchema.safeParse({ ...base, startsAt: "2027-06-12T16:00", endsAt: "2027-06-13T01:00" }).success).toBe(true);
  });
});

describe("eventFormSchema — шаблон запрошення", () => {
  const base = {
    title: "Весілля",
    type: "WEDDING",
    description: "",
    timezone: "Europe/Kyiv",
    startsAt: "",
    endsAt: "",
    rsvpDeadline: "",
    locationName: "",
    locationAddress: "",
    locationUrl: "",
  };
  it("зберігає обраний існуючий шаблон", () => {
    const result = eventFormSchema.safeParse({ ...base, templateKey: "classic" });
    expect(result.success && result.data.templateKey).toBe("classic");
  });
  it("без значення підставляє шаблон за замовчуванням", () => {
    const result = eventFormSchema.safeParse({ ...base, templateKey: "" });
    expect(result.success && result.data.templateKey).toBe("classic");
  });
  it("відхиляє невідомий шаблон", () => {
    const result = eventFormSchema.safeParse({ ...base, templateKey: "neon" });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]).toMatchObject({ path: ["templateKey"], message: "Оберіть шаблон запрошення" });
  });
});
