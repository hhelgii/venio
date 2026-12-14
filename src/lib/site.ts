export const siteConfig = {
  name: "Venio",
  description:
    "Персоналізовані онлайн-запрошення та планування святкових подій: весілля, дні народження, ювілеї, вечірки.",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
};

export function absoluteUrl(path = "/") {
  return new URL(path, siteConfig.url).toString();
}
