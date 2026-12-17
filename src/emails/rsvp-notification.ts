import { emailButton, emailLayout, escapeHtml } from "./layout";

export type GuestAnswer = {
  name: string;
  attending: boolean;
  needsHotel: boolean | null;
  needsTransport: boolean | null;
  comment: string | null;
};

/** Короткий підсумок по гостю: "готель, трансфер" */
function extras(g: GuestAnswer) {
  if (!g.attending) return [];
  return [g.needsHotel ? "потрібен готель" : null, g.needsTransport ? "потрібен трансфер" : null].filter(
    (v): v is string => Boolean(v),
  );
}

export function rsvpNotificationEmail({
  eventTitle,
  greeting,
  guests,
  isUpdate,
  dashboardUrl,
}: {
  eventTitle: string;
  greeting: string;
  guests: GuestAnswer[];
  isUpdate: boolean;
  dashboardUrl: string;
}) {
  const attending = guests.filter((g) => g.attending).length;
  const names = guests.map((g) => g.name).join(", ");
  const summary = attending === 0 ? "не зможуть прийти" : `будуть: ${attending} з ${guests.length}`;
  const subject = `${isUpdate ? "Оновлена відповідь" : "Нова відповідь"}: ${names} — ${summary}`;

  const rows = guests
    .map((g) => {
      const details = extras(g);
      return `<tr><td style="padding:10px 0;border-bottom:1px solid #efcfd3;">
        <strong>${escapeHtml(g.name)}</strong> —
        <span style="font-weight:600;color:${g.attending ? "#047857" : "#be123c"};">${g.attending ? "Буде" : "Не буде"}</span>
        ${details.length ? `<div style="margin-top:4px;font-size:13px;color:#57534e;">${escapeHtml(details.join(", "))}</div>` : ""}
        ${g.comment ? `<div style="margin-top:4px;font-size:13px;color:#57534e;white-space:pre-line;">«${escapeHtml(g.comment)}»</div>` : ""}
      </td></tr>`;
    })
    .join("");

  const html = emailLayout({
    preview: subject,
    body: `
      <p style="margin:0 0 4px;color:#78716c;font-size:13px;">${escapeHtml(eventTitle)}</p>
      <p style="margin:0 0 16px;font-size:18px;font-weight:600;">${isUpdate ? "Гості оновили відповідь" : "Гості відповіли на запрошення"}</p>
      <p style="margin:0 0 16px;font-style:italic;">${escapeHtml(greeting)}</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:15px;margin-bottom:24px;">${rows}</table>
      <p style="margin:0;">${emailButton(dashboardUrl, "Відкрити список гостей")}</p>
    `,
  });

  const text = [
    `${eventTitle}: ${isUpdate ? "оновлена відповідь" : "нова відповідь"}`,
    greeting,
    "",
    ...guests.flatMap((g) => [
      `• ${g.name}: ${g.attending ? "буде" : "не буде"}${extras(g).length ? ` (${extras(g).join(", ")})` : ""}`,
      ...(g.comment ? [`  Коментар: ${g.comment}`] : []),
    ]),
    "",
    dashboardUrl,
  ].join("\n");

  return { subject, html, text };
}
