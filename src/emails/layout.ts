export function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Базова обгортка листів Venio (табличний макет для сумісності з поштовими клієнтами). */
export function emailLayout({ preview, body }: { preview: string; body: string }) {
  return `<!DOCTYPE html>
<html lang="uk">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Venio</title>
  </head>
  <body style="margin:0;padding:0;background:#fefcfa;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#1c1917;">
    <span style="display:none;max-height:0;overflow:hidden;">${escapeHtml(preview)}</span>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#fefcfa;border:1px solid #b3c395;border-radius:16px;padding:32px 28px;">
            <tr>
              <td style="font-size:22px;font-weight:700;letter-spacing:-0.02em;padding-bottom:24px;">Venio</td>
            </tr>
            <tr>
              <td style="font-size:16px;line-height:1.6;">${body}</td>
            </tr>
          </table>
          <p style="font-size:12px;color:#78716c;margin-top:16px;">Venio — запрошення та планування свят</p>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function emailButton(href: string, label: string) {
  return `<a href="${escapeHtml(href)}" style="display:inline-block;background:#778c64;color:#ffffff;text-decoration:none;font-weight:600;padding:14px 24px;border-radius:10px;">${escapeHtml(label)}</a>`;
}
