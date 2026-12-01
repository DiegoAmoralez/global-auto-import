import { loadCmsContent } from "@/lib/cms/storage";

const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

/** Email администратора из CMS (localStorage + hydrate с Supabase). */
export const getConfiguredLeadsEmail = (): string | undefined => {
  const { siteSettings } = loadCmsContent();
  const leadsEmail = siteSettings.leadsEmail?.trim();
  if (leadsEmail && isEmail(leadsEmail)) return leadsEmail;

  const publicEmail = siteSettings.email?.trim();
  if (publicEmail && isEmail(publicEmail)) return publicEmail;

  return undefined;
};

/** Опциональный Telegram chat_id из CMS (пусто — личка с ботом после /start). */
export const getConfiguredLeadsTelegram = (): string | undefined => {
  const chatId = loadCmsContent().siteSettings.leadsTelegram?.trim();
  return chatId || undefined;
};

export const getConfiguredLeadsEmailEnabled = (): boolean =>
  loadCmsContent().siteSettings.leadsEmailEnabled ?? true;

export const getConfiguredLeadsTelegramEnabled = (): boolean =>
  loadCmsContent().siteSettings.leadsTelegramEnabled ?? true;
