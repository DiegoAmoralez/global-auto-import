export const formatDeliveryError = (raw: string): string => {
  const message = raw.trim();
  if (!message) return "Не удалось отправить заявку.";

  if (message.includes("can only send testing emails")) {
    const emailMatch = message.match(/\(([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})\)/);
    const allowed = emailMatch?.[1] ?? "ваш email в аккаунте Resend";
    return `Resend (тестовый режим): письма можно отправлять только на ${allowed}. Укажите этот адрес в CMS → Email администратора или подтвердите домен на resend.com/domains.`;
  }

  if (message.includes("TELEGRAM_BOT_TOKEN") || message.includes("telegram_bot_token")) {
    return "Telegram: задайте токен бота — api/config.php (telegram_bot_token) на хостинге или TELEGRAM_BOT_TOKEN в .env.local для npm run dev.";
  }

  if (message.includes("нажмите") && message.includes("Start")) {
    return message;
  }

  if (message.includes("chat not found") || message.includes("Chat not found")) {
    return "Telegram: чат не найден. Откройте бота и нажмите Start, либо проверьте chat_id (один минус: -100…).";
  }

  if (message.includes("not enough rights") || message.includes("have no rights")) {
    return "Telegram: у бота нет прав писать в этот чат. Для канала/группы сделайте бота администратором.";
  }

  if (message.includes("bot was kicked") || message.includes("kicked from")) {
    return "Telegram: бота удалили из чата. Добавьте снова и нажмите Start (личка) или назначьте админом (канал/группа).";
  }

  if (message.includes("Forbidden:")) {
    return `Telegram: ${message.replace(/^Forbidden:\s*/i, "")}`;
  }

  try {
    const parsed = JSON.parse(message) as { message?: string };
    if (parsed.message) return formatDeliveryError(parsed.message);
  } catch {
    /* plain text */
  }

  return message.length > 240 ? `${message.slice(0, 240)}…` : message;
};
