import { emailButton, emailLayout, escapeHtml } from "./layout";

export function coHostInviteEmail({
  inviterName,
  eventTitle,
  url,
  expiresInDays,
}: {
  inviterName: string;
  eventTitle: string;
  url: string;
  expiresInDays: number;
}) {
  const subject = `${inviterName} запрошує вас керувати подією «${eventTitle}» у Venio`;
  const html = emailLayout({
    preview: `Запрошення стати співорганізатором події «${eventTitle}»`,
    body: `
      <p style="margin:0 0 16px;"><strong>${escapeHtml(inviterName)}</strong> запрошує вас стати співорганізатором події
      <strong>«${escapeHtml(eventTitle)}»</strong> у Venio.</p>
      <p style="margin:0 0 24px;">Ви зможете разом керувати списком гостей, запрошеннями та відповідями.</p>
      <p style="margin:0 0 24px;">${emailButton(url, "Прийняти запрошення")}</p>
      <p style="margin:0;font-size:13px;color:#78716c;">Посилання дійсне ${expiresInDays} днів. Увійдіть у Venio з цією ж email-адресою, щоб прийняти запрошення. Якщо ви не очікували цього листа — просто проігноруйте його.</p>
    `,
  });
  const text = `${inviterName} запрошує вас стати співорганізатором події «${eventTitle}» у Venio.\n\nПрийняти запрошення:\n${url}\n\nПосилання дійсне ${expiresInDays} днів.`;
  return { subject, html, text };
}
