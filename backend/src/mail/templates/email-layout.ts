export type EmailRow = { label: string; value: string };
export type StatusTone = 'info' | 'success' | 'warning' | 'danger' | 'neutral';

export interface EmailTemplateOptions {
  appName: string;
  title: string;
  preheader?: string;
  greeting: string;
  intro: string;
  rows?: EmailRow[];
  statusChange?: { from: string; to: string; tone?: StatusTone };
  comment?: string;
  bulletList?: string[];
  footerNote?: string;
}

const BRAND = {
  primary: '#e30613',
  primaryDark: '#c40511',
  primaryLight: '#ff4d57',
  bg: '#f7f7f7',
  text: '#1a1a1a',
  muted: '#6b7280',
};

const TONE_COLORS: Record<StatusTone, { bg: string; text: string; border: string }> = {
  info: { bg: '#fff0f0', text: '#c40511', border: '#fecaca' },
  success: { bg: '#f0fdf4', text: '#15803d', border: '#bbf7d0' },
  warning: { bg: '#fffbeb', text: '#b45309', border: '#fde68a' },
  danger: { bg: '#fef2f2', text: '#b91c1c', border: '#fecaca' },
  neutral: { bg: '#f7f7f7', text: '#475569', border: '#e8e8e8' },
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function rowsHtml(rows: EmailRow[]): string {
  if (!rows.length) return '';
  const items = rows
    .map(
      (r) => `
        <tr>
          <td style="padding:10px 12px;color:#64748b;font-size:13px;width:38%;vertical-align:top;border-bottom:1px solid #f1f5f9;">
            ${escapeHtml(r.label)}
          </td>
          <td style="padding:10px 12px;color:#0f172a;font-size:14px;font-weight:600;border-bottom:1px solid #f1f5f9;">
            ${escapeHtml(r.value)}
          </td>
        </tr>`,
    )
    .join('');
  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0 8px;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;background:#fff;">
      ${items}
    </table>`;
}

function statusChangeHtml(from: string, to: string, tone: StatusTone = 'info'): string {
  const colors = TONE_COLORS[tone];
  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0;">
      <tr>
        <td style="width:46%;padding:14px 16px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;text-align:center;">
          <span style="display:block;font-size:11px;color:#94a3b8;text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px;">Было</span>
          <span style="font-size:15px;font-weight:600;color:#475569;">${escapeHtml(from)}</span>
        </td>
        <td style="width:8%;text-align:center;color:#94a3b8;font-size:20px;">→</td>
        <td style="width:46%;padding:14px 16px;background:${colors.bg};border:1px solid ${colors.border};border-radius:12px;text-align:center;">
          <span style="display:block;font-size:11px;color:#94a3b8;text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px;">Стало</span>
          <span style="font-size:15px;font-weight:700;color:${colors.text};">${escapeHtml(to)}</span>
        </td>
      </tr>
    </table>`;
}

function bulletListHtml(items: string[]): string {
  if (!items.length) return '';
  const lis = items
    .map(
      (item) =>
        `<li style="margin:0 0 8px;font-size:14px;line-height:1.5;color:#334155;">${escapeHtml(item)}</li>`,
    )
    .join('');
  return `
    <ul style="margin:16px 0 0;padding-left:20px;">
      ${lis}
    </ul>`;
}

function commentHtml(comment: string): string {
  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:16px;">
      <tr>
        <td style="padding:14px 16px;background:#fffbeb;border:1px solid #fde68a;border-radius:12px;">
          <div style="font-size:12px;font-weight:700;color:#b45309;margin-bottom:6px;">Комментарий</div>
          <div style="font-size:14px;line-height:1.5;color:#78350f;">${escapeHtml(comment)}</div>
        </td>
      </tr>
    </table>`;
}

export function buildEmailHtml(options: EmailTemplateOptions): string {
  const preheader = escapeHtml(options.preheader ?? options.intro);
  const rows = options.rows ? rowsHtml(options.rows) : '';
  const status = options.statusChange
    ? statusChangeHtml(
        options.statusChange.from,
        options.statusChange.to,
        options.statusChange.tone ?? 'info',
      )
    : '';
  const comment = options.comment?.trim() ? commentHtml(options.comment.trim()) : '';
  const bulletList = options.bulletList?.length
    ? bulletListHtml(options.bulletList)
    : '';
  const footer = escapeHtml(
    options.footerNote ??
      'Это автоматическое уведомление CRM приёмной комиссии. Отвечать на это письмо не нужно.',
  );

  return `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(options.title)}</title>
</head>
<body style="margin:0;padding:0;background:${BRAND.bg};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${preheader}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BRAND.bg};padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;">
          <tr>
            <td style="padding:0 0 16px;text-align:center;">
              <div style="display:inline-block;padding:10px 18px;background:${BRAND.primary};border-radius:999px;color:#fff;font-size:13px;font-weight:700;letter-spacing:.04em;">
                ${escapeHtml(options.appName)}
              </div>
            </td>
          </tr>
          <tr>
            <td style="background:#ffffff;border-radius:16px;box-shadow:0 10px 30px rgba(15,23,42,.08);overflow:hidden;">
              <div style="height:6px;background:linear-gradient(90deg,${BRAND.primaryDark},${BRAND.primary},${BRAND.primaryLight});"></div>
              <div style="padding:28px 28px 8px;">
                <h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;color:${BRAND.text};">${escapeHtml(options.title)}</h1>
                <p style="margin:0 0 8px;font-size:15px;line-height:1.6;color:#334155;">${escapeHtml(options.greeting)}</p>
                <p style="margin:0;font-size:15px;line-height:1.6;color:${BRAND.muted};">${escapeHtml(options.intro)}</p>
              </div>
              <div style="padding:0 28px 24px;">
                ${rows}
                ${bulletList}
                ${status}
                ${comment}
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 8px 0;text-align:center;font-size:12px;line-height:1.5;color:#94a3b8;">
              ${footer}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function statusToneFromCode(code: string): StatusTone {
  const map: Record<string, StatusTone> = {
    new: 'neutral',
    on_review: 'info',
    needs_clarification: 'warning',
    approved: 'success',
    needs_payment: 'warning',
    paid: 'success',
    unchecked: 'neutral',
    confirmed: 'success',
    rejected: 'danger',
  };
  return map[code] ?? 'info';
}
