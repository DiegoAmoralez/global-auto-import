export type LeadSource =
  | "calculator"
  | "vip_calculator"
  | "contacts"
  | "in_stock_booking"
  | "chat";

export type LeadContact = {
  name?: string;
  email?: string;
  phone?: string;
  messenger?: string;
};

export type LeadContextValue = string | number | boolean | null | undefined;

export type LeadSubmission = {
  source: LeadSource;
  contact: LeadContact;
  context?: Record<string, LeadContextValue>;
  pageUrl?: string;
  /** Email администратора из CMS (для маршрутизации заявки) */
  leadsEmail?: string;
  /** Отправлять заявки на email */
  leadsEmailEnabled?: boolean;
  /** Опциональный Telegram chat_id из CMS (@channel / -100…); пусто — личка с ботом */
  leadsTelegram?: string;
  /** Отправлять заявки в Telegram-бот */
  leadsTelegramEnabled?: boolean;
  /** Honeypot — должно оставаться пустым */
  website?: string;
};

export type LeadEmailContent = {
  subject: string;
  text: string;
  html: string;
};
