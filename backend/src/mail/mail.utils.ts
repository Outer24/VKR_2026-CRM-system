/** Извлекает email из строки вида `Имя <user@mail.ru>` или `user@mail.ru`. */
export function extractEmailAddress(from: string): string | null {
  const match = from.match(/<([^>]+)>/);
  if (match) return match[1].trim().toLowerCase();
  const plain = from.trim();
  if (plain.includes('@')) return plain.toLowerCase();
  return null;
}

/** Mail.ru и др. требуют, чтобы From совпадал с SMTP_USER. */
export function resolveMailFrom(
  mailFrom: string | undefined,
  smtpUser: string | undefined,
  appName = 'CRM ПК',
): string {
  const user = smtpUser?.trim();
  if (!user) {
    return mailFrom || `${appName} <noreply@local>`;
  }

  const fromEmail = mailFrom ? extractEmailAddress(mailFrom) : null;
  if (fromEmail && fromEmail === user.toLowerCase()) {
    return mailFrom!;
  }

  const displayName =
    mailFrom && mailFrom.includes('<')
      ? mailFrom.replace(/<[^>]+>/, '').trim() || appName
      : appName;

  return `${displayName} <${user}>`;
}
