import { emailButton, emailLayout, escapeHtml } from "./layout";

export function signInEmail({ url, host }: { url: string; host: string }) {
  const subject = "Вхід у Venio";
  const html = emailLayout({
    preview: "Ваше посилання для входу в Venio",
    body: `
      <p style="margin:0 0 16px;">Вітаємо! Натисніть кнопку нижче, щоб увійти в <strong>${escapeHtml(host)}</strong>.</p>
      <p style="margin:0 0 24px;">${emailButton(url, "Увійти у Venio")}</p>
      <p style="margin:0;font-size:13px;color:#78716c;">Посилання дійсне 24 години та може бути використане лише один раз. Якщо ви не запитували вхід — просто проігноруйте цей лист.</p>
    `,
  });
  const text = `Вхід у Venio (${host})\n\nПерейдіть за посиланням, щоб увійти:\n${url}\n\nЯкщо ви не запитували вхід — проігноруйте цей лист.`;
  return { subject, html, text };
}
