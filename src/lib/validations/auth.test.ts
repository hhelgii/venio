import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema } from "./auth";

const valid = { name: "", email: "  Olena@Example.com ", password: "secret-123", confirmPassword: "secret-123" };

describe("registerSchema", () => {
  it("нормалізує email і приймає коректні дані", () => {
    const result = registerSchema.parse(valid);
    expect(result.email).toBe("olena@example.com");
    expect(result.name).toBeNull();
  });

  it("пароль коротший за 8 символів", () => {
    const result = registerSchema.safeParse({ ...valid, password: "short", confirmPassword: "short" });
    expect(result.success).toBe(false);
  });

  it("паролі не збігаються", () => {
    const result = registerSchema.safeParse({ ...valid, confirmPassword: "secret-124" });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(["confirmPassword"]);
  });

  it("понад 72 байти (обмеження bcrypt)", () => {
    const long = "ї".repeat(40); // 80 байтів у UTF-8
    expect(registerSchema.safeParse({ ...valid, password: long, confirmPassword: long }).success).toBe(false);
  });

  it("пароль лише з пробілів", () => {
    const spaces = " ".repeat(10);
    expect(registerSchema.safeParse({ ...valid, password: spaces, confirmPassword: spaces }).success).toBe(false);
  });
});

describe("loginSchema", () => {
  it("вимагає пароль", () => {
    expect(loginSchema.safeParse({ email: "a@b.co", password: "" }).success).toBe(false);
  });
});
