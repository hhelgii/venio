import "server-only";
import bcrypt from "bcryptjs";

const COST = 12;

// Хеш-«пустушка»: перевірка для неіснуючого email займає стільки ж часу,
// скільки й для справжнього (захист від перебору адрес за часом відповіді).
const DUMMY_HASH = "$2b$12$OY5N2kuGpAhOzzmjh96U6.kTuxd8A5WRsJjP47yVSCuUE2tYQMohm";

export function hashPassword(password: string) {
  return bcrypt.hash(password, COST);
}

/** Порівняння за сталий час; для користувача без пароля завжди false. */
export async function verifyPassword(password: string, hash: string | null | undefined) {
  const ok = await bcrypt.compare(password, hash ?? DUMMY_HASH);
  return Boolean(hash) && ok;
}
