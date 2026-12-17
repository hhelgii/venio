import { toast as sonner, type ExternalToast } from "sonner";

/**
 * Сповіщення у стилі Venio: короткий заголовок («Готово.») + спокійний підпис
 * з конкретним повідомленням. Якщо підпис переданий явно — повідомлення стає заголовком.
 */
const TITLES = {
  success: "Готово.",
  error: "Не вдалося.",
  info: "До відома.",
} as const;

function make(kind: keyof typeof TITLES) {
  return (message?: string, options: ExternalToast = {}) =>
    options.description !== undefined
      ? sonner[kind](message, options)
      : sonner[kind](TITLES[kind], { ...options, description: message });
}

export const toast = {
  success: make("success"),
  error: make("error"),
  info: make("info"),
  dismiss: sonner.dismiss,
};
