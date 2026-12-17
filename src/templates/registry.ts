import { classicConfig } from "./classic/config";
import type { Audience } from "@/lib/greeting";
import type { TemplateConfig, TemplateOverrides } from "./types";

/** Реєстр шаблонів. Новий шаблон = новий конфіг + компонент, без змін у БД. */
export const templates = {
  classic: classicConfig,
} satisfies Record<string, TemplateConfig>;

export type TemplateKey = keyof typeof templates;

export const DEFAULT_TEMPLATE: TemplateKey = "classic";

export function isTemplateKey(key: string): key is TemplateKey {
  return Object.hasOwn(templates, key);
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Глибоке злиття: лише ключі, що існують у базовому конфігу, і лише того ж типу. */
function mergeKnown<T>(base: T, overrides: unknown): T {
  if (!isPlainObject(base) || !isPlainObject(overrides)) return base;
  const result: Record<string, unknown> = { ...base };
  for (const [key, baseValue] of Object.entries(base)) {
    if (!Object.hasOwn(overrides, key)) continue;
    const value = overrides[key];
    if (isPlainObject(baseValue)) result[key] = mergeKnown(baseValue, value);
    else if (typeof value === typeof baseValue) result[key] = value;
  }
  return result as T;
}

/**
 * Конфіг шаблону для події: базовий шаблон + оверрайди з Event.templateConfig.
 * Невідомі ключі та значення неправильного типу ігноруються (захист від зіпсованого JSON).
 */
export function resolveTemplate(templateKey: string, overrides?: unknown): TemplateConfig {
  const base = isTemplateKey(templateKey) ? templates[templateKey] : templates[DEFAULT_TEMPLATE];
  const { key, name, description, ...rest } = base;
  return { key, name, description, ...mergeKnown(rest, overrides as TemplateOverrides) };
}

/** Конфіг з текстами під адресата: кілька гостей («ви»), один на «Ви» або один на «ти». */
export function configForAudience(config: TemplateConfig, audience: Audience): TemplateConfig {
  if (audience === "plural") return config;
  return { ...config, texts: { ...config.texts, ...config.audienceTexts[audience] } };
}

/** Список шаблонів для вибору у формі події (ключ + назва), у порядку реєстру. */
export function templateOptions(): { key: TemplateKey; name: string }[] {
  return Object.values(templates).map((t) => ({ key: t.key as TemplateKey, name: t.name }));
}
