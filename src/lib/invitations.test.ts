import { describe, expect, it } from "vitest";
import { effectiveDeadline, getInvitationStatus, isRsvpClosed } from "./invitations";

describe("effectiveDeadline", () => {
  const event = new Date("2027-06-01T12:00:00Z");
  const own = new Date("2027-06-05T12:00:00Z");

  it("власна дата запрошення має пріоритет над датою події", () => {
    expect(effectiveDeadline(own, event)).toEqual(own);
  });
  it("без власної — дедлайн події", () => {
    expect(effectiveDeadline(null, event)).toEqual(event);
  });
  it("приймає ISO-рядки (дані з клієнта)", () => {
    expect(effectiveDeadline(own.toISOString(), null)).toEqual(own);
  });
  it("без жодної дати — без обмеження", () => {
    expect(effectiveDeadline(null, null)).toBeNull();
  });
});

describe("isRsvpClosed", () => {
  const deadline = new Date("2027-06-01T12:00:00Z");
  it("до дедлайну — відкрито", () => {
    expect(isRsvpClosed(deadline, new Date("2027-06-01T11:59:59Z"))).toBe(false);
  });
  it("у момент дедлайну і після — закрито", () => {
    expect(isRsvpClosed(deadline, deadline)).toBe(true);
    expect(isRsvpClosed(deadline, new Date("2027-07-01T00:00:00Z"))).toBe(true);
  });
  it("без дедлайну — завжди відкрито", () => {
    expect(isRsvpClosed(null)).toBe(false);
  });
});

describe("getInvitationStatus", () => {
  it.each([
    [null, "NONE"],
    [{ viewedAt: null, respondedAt: null }, "CREATED"],
    [{ viewedAt: "2027-01-01", respondedAt: null }, "VIEWED"],
    [{ viewedAt: "2027-01-01", respondedAt: "2027-01-02" }, "RESPONDED"],
  ] as const)("%j → %s", (group, expected) => {
    expect(getInvitationStatus(group)).toBe(expected);
  });
});
