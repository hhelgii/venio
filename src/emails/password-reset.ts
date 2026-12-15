import { emailButton, emailLayout } from "./layout";

export function passwordResetEmail({ url }: { url: string }) {
  const subject = "Відновлення пароля у Venio";
  const html = emailLayout({
    preview: "Посилання для встановлення нового пароля",
    body: `
      <p style="margin:0 0 16px;">Ви (або хтось інший) запросили відновлення пароля для облікового запису Venio.</p>
      <p style="margin:0 0 24px;">${emailButton(url, "Встановити новий пароль")}</p>
      <p style="margin:0;font-size:13px;color:#78716c;">Посилання дійсне 1 годину і спрацює лише один раз. Якщо ви не запитували відновлення — просто проігноруйте цей лист, пароль не зміниться.</p>
    `,
  });
  const text = `Відновлення пароля у Venio\n\nВстановіть новий пароль за посиланням (дійсне 1 годину):\n${url}\n\nЯкщо ви не запитували відновлення — проігноруйте цей лист.`;
  return { subject, html, text };
}
