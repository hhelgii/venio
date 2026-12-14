import { describe, expect, it } from "vitest";
import { buildIcs, googleCalendarUrl } from "./calendar";

const event = {
  title: "Весілля Олени; та Тараса",
  description: "Рядок 1\nРядок 2",
  startsAt: new Date("2027-06-12T13:00:00Z"),
  location: "Київ, вул. Хрещатик, 1",
  url: "https://venio.app/invite/abcdefghij",
  uid: "grp1",
};

describe("buildIcs", () => {
  const ics = buildIcs(event);
  const unfolded = ics.replace(/\r\n /g, "");
  it("містить дати в UTC і тривалість за замовчуванням 4 год", () => {
    expect(ics).toContain("DTSTART:20270612T130000Z");
    expect(ics).toContain("DTEND:20270612T170000Z");
  });
  it("екранує спецсимволи", () => {
    expect(unfolded).toContain("SUMMARY:Весілля Олени\\; та Тараса");
    expect(unfolded).toContain("LOCATION:Київ\\, вул. Хрещатик\\, 1");
  });
  it("використовує CRLF і рядки ≤ 75 октетів", () => {
    for (const line of ics.split("\r\n")) {
      expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    }
  });
});

describe("googleCalendarUrl", () => {
  it("формує посилання з датами", () => {
    expect(googleCalendarUrl(event)).toContain("dates=20270612T130000Z%2F20270612T170000Z");
  });
});
