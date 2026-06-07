/** Нормализация chat_id: @channel, -100..., числовой id или ссылка t.me/channel */
export const normalizeTelegramChatId = (value: string): string | null => {
  let trimmed = value.trim().replace(/\s+/g, "");
  if (!trimmed) return null;

  // Частая опечатка: --100... вместо -100...
  if (/^--\d+$/.test(trimmed)) {
    trimmed = trimmed.slice(1);
  }

  if (trimmed.startsWith("@")) return trimmed;

  if (/^-?\d+$/.test(trimmed)) return trimmed;

  const tmeMatch = trimmed.match(/(?:https?:\/\/)?t\.me\/([A-Za-z0-9_]+)/i);
  if (tmeMatch?.[1]) return `@${tmeMatch[1]}`;

  if (/^[A-Za-z0-9_]{3,}$/.test(trimmed)) return `@${trimmed}`;

  return trimmed;
};

export const sendTelegramLeadMessage = async (botToken: string, chatId: string, text: string) => {
  const token = botToken.trim();
  if (!token) throw new Error("TELEGRAM_BOT_TOKEN не настроен. Добавьте в .env.local и перезапустите npm run dev.");

  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text: text.slice(0, 4000),
      disable_web_page_preview: true,
    }),
  });

  const payload = (await response.json()) as { ok?: boolean; description?: string };
  if (!response.ok || !payload.ok) {
    throw new Error(payload.description ?? "Telegram API вернул ошибку.");
  }
};
