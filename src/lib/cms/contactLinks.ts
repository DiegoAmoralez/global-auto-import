/** Ссылка на Telegram: явный URL или https://t.me/username из ника @name */
export const resolveTelegramHref = (explicitHref: string, telegramHandle: string): string => {
  const trimmed = explicitHref.trim();
  if (trimmed) return trimmed;
  const user = telegramHandle.replace(/^@/, "").trim();
  return user ? `https://t.me/${user}` : "";
};

export const resolveMailtoHref = (email: string): string => {
  const e = email.trim();
  return e ? `mailto:${e}` : "";
};
