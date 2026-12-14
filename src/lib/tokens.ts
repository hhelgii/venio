import "server-only";
import { createHash, randomBytes } from "node:crypto";

/** Криптографічно стійкий токен для посилань (base64url, 256 біт). */
export function generateToken(bytes = 32) {
  return randomBytes(bytes).toString("base64url");
}

/** У БД зберігається лише SHA-256 хеш токена. */
export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}
