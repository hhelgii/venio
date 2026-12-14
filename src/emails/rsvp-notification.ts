import { emailButton, emailLayout, escapeHtml } from "./layout";

type GuestAnswer = { name: string; attending: boolean };

const yesNo = (v: boolean | null) => (v === null ? "—" : v ? "Так" : "Ні");

export function rsvpNotificationEmail({
  eventTitle,
  greeting,
  guests,
  needsHotel,
  needsTransport,
  comment,
  isUpdate,
  dashboardUrl,
}: {
  eventTitle: string;
  greeting: string;
  guests: GuestAnswer[];
  needsHotel: boolean | null;
  needsTransport: boolean | null;
  comment: string | null;
  isUpdate: boolean;
  dashboardUrl: string;
}) {
  const attending = guests.filter((g) => g.attending).length;
  const names = guests.map((g) => g.name).join(", ");
  const summary = attending === 0 ? "не зможуть прийти" : `будуть: ${attending} з ${guests.length}`;
  const subject = `${isUpdate ? "Оновлена відповідь" : "Нова відповідь"}: ${names} — ${summary}`;

  const rows = guests
    .map(
      (g) => `<tr>
        <td style="padding:8px 0;border-bottom:1px solid #eee;">${escapeHtml(g.name)}</td>
        <td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right;font-weight:600;color:${g.attending ? "#047857" : "#be123c"};">${g.attending ? "Буде" : "Не буде"}</td>
      </tr>`,
    )
    .join("");

  const extra =
    attending > 0
      ? `<tr><td style="padding:8px 0;border-bottom:1px solid #eee;color:#78716c;">Готель</td><td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right;">${yesNo(needsHotel)}</td></tr>
         <tr><td style="padding:8px 0;border-bottom:1px solid #eee;color:#78716c;">Трансфер</td><td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right;">${yesNo(needsTransport)}</td></tr>`
      : "";

  const html = emailLayout({
    preview: subject,
    body: `
      <p style="margin:0 0 4px;color:#78716c;font-size:13px;">${escapeHtml(eventTitle)}</p>
      <p style="margin:0 0 16px;font-size:18px;font-weight:600;">${isUpdate ? "Гості оновили відповідь" : "Гості відповіли на запрошення"}</p>
      <p style="margin:0 0 16px;font-style:italic;">${escapeHtml(greeting)}</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:15px;margin-bottom:16px;">${rows}${extra}</table>
      ${comment ? `<p style="margin:0 0 4px;color:#78716c;font-size:13px;">Коментар</p><p style="margin:0 0 24px;white-space:pre-line;">${escapeHtml(comment)}</p>` : ""}
      <p style="margin:0;">${emailButton(dashboardUrl, "Відкрити список гостей")}</p>
    `,
  });

  const text = [
    `${eventTitle}: ${isUpdate ? "оновлена відповідь" : "нова відповідь"}`,
    greeting,
    "",
    ...guests.map((g) => `• ${g.name}: ${g.attending ? "буде" : "не буде"}`),
    ...(attending > 0 ? [`Готель: ${yesNo(needsHotel)}`, `Трансфер: ${yesNo(needsTransport)}`] : []),
    ...(comment ? ["", `Коментар: ${comment}`] : []),
    "",
    dashboardUrl,
  ].join("\n");

  return { subject, html, text };
}
