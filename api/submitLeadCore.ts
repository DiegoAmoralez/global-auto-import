import { createClient } from "@supabase/supabase-js";
import { buildLeadEmail } from "../src/lib/leads/emailTemplates";
import { formatDeliveryError } from "../src/lib/leads/formatDeliveryError";
import { type LeadContact, type LeadSource, type LeadSubmission } from "../src/lib/leads/types";
import { normalizeTelegramChatId, resolveTelegramChatFromUpdates, sendTelegramLeadMessage } from "./telegramLead";

type CmsSiteSettings = {
  leadsEmail?: string;
  email?: string;
  leadsTelegram?: string;
  leadsEmailEnabled?: boolean;
  leadsTelegramEnabled?: boolean;
};

export type SubmitLeadEnv = {
  supabaseUrl?: string;
  supabaseServiceKey?: string;
  resendApiKey?: string;
  resendFrom?: string;
  resendReplyTo?: string;
  telegramBotToken?: string;
  telegramChatFallback?: string;
  leadsEmailFallback?: string;
  brandName?: string;
};

export type SubmitLeadResult = {
  ok: boolean;
  stored?: boolean;
  emailSent?: boolean;
  telegramSent?: boolean;
  telegramWarning?: string;
  error?: string;
  status?: number;
};

const ALLOWED_SOURCES = new Set<LeadSource>([
  "calculator",
  "vip_calculator",
  "contacts",
  "in_stock_booking",
  "chat",
]);

const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

const sanitizeContact = (raw: unknown): LeadContact => {
  if (!raw || typeof raw !== "object") return {};
  const contact = raw as Record<string, unknown>;
  return {
    name: typeof contact.name === "string" ? contact.name.trim().slice(0, 120) : undefined,
    email: typeof contact.email === "string" ? contact.email.trim().slice(0, 160) : undefined,
    phone: typeof contact.phone === "string" ? contact.phone.trim().slice(0, 40) : undefined,
    messenger: typeof contact.messenger === "string" ? contact.messenger.trim().slice(0, 120) : undefined,
  };
};

const sanitizeContext = (raw: unknown): Record<string, string | number | boolean | null> => {
  if (!raw || typeof raw !== "object") return {};
  const context: Record<string, string | number | boolean | null> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof value === "string") context[key] = value.trim().slice(0, 2000);
    else if (typeof value === "number" && Number.isFinite(value)) context[key] = value;
    else if (typeof value === "boolean") context[key] = value;
    else if (value === null) context[key] = null;
  }
  return context;
};

export const parseLeadSubmission = (body: unknown): LeadSubmission | null => {
  if (!body || typeof body !== "object") return null;
  const raw = body as Record<string, unknown>;
  const source = raw.source;
  if (typeof source !== "string" || !ALLOWED_SOURCES.has(source as LeadSource)) return null;

  const contact = sanitizeContact(raw.contact);
  const hasContact = Boolean(contact.name || contact.email || contact.phone || contact.messenger);
  const hasContext = Object.keys(sanitizeContext(raw.context)).length > 0;
  if (!hasContact && !hasContext) return null;

  if (contact.email && !isEmail(contact.email)) return null;

  return {
    source: source as LeadSource,
    contact,
    context: sanitizeContext(raw.context),
    pageUrl: typeof raw.pageUrl === "string" ? raw.pageUrl.trim().slice(0, 500) : undefined,
    leadsEmail: typeof raw.leadsEmail === "string" ? raw.leadsEmail.trim().slice(0, 160) : undefined,
    leadsEmailEnabled: typeof raw.leadsEmailEnabled === "boolean" ? raw.leadsEmailEnabled : undefined,
    leadsTelegram: typeof raw.leadsTelegram === "string" ? raw.leadsTelegram.trim().slice(0, 120) : undefined,
    leadsTelegramEnabled: typeof raw.leadsTelegramEnabled === "boolean" ? raw.leadsTelegramEnabled : undefined,
    website: typeof raw.website === "string" ? raw.website : undefined,
  };
};

const readCmsSettings = async (env: SubmitLeadEnv): Promise<CmsSiteSettings | null> => {
  if (!env.supabaseUrl || !env.supabaseServiceKey) return null;
  const supabase = createClient(env.supabaseUrl, env.supabaseServiceKey);
  const { data, error } = await supabase.from("cms_content").select("content").eq("id", "main").maybeSingle();
  if (error || !data?.content || typeof data.content !== "object") return null;
  return (data.content as { siteSettings?: CmsSiteSettings }).siteSettings ?? null;
};

const resolveLeadsEmailEnabled = async (env: SubmitLeadEnv, clientValue?: boolean): Promise<boolean> => {
  if (typeof clientValue === "boolean") return clientValue;
  const settings = await readCmsSettings(env);
  if (typeof settings?.leadsEmailEnabled === "boolean") return settings.leadsEmailEnabled;
  return true;
};

const resolveLeadsTelegramEnabled = async (env: SubmitLeadEnv, clientValue?: boolean): Promise<boolean> => {
  if (typeof clientValue === "boolean") return clientValue;
  const settings = await readCmsSettings(env);
  if (typeof settings?.leadsTelegramEnabled === "boolean") return settings.leadsTelegramEnabled;
  return true;
};

const resolveRecipientEmail = async (env: SubmitLeadEnv, clientLeadsEmail?: string): Promise<string | null> => {
  const settings = await readCmsSettings(env);
  const leadsEmail = settings?.leadsEmail?.trim();
  const publicEmail = settings?.email?.trim();
  if (leadsEmail && isEmail(leadsEmail)) return leadsEmail;
  if (publicEmail && isEmail(publicEmail)) return publicEmail;

  if (clientLeadsEmail && isEmail(clientLeadsEmail)) return clientLeadsEmail.trim();
  if (env.leadsEmailFallback && isEmail(env.leadsEmailFallback)) return env.leadsEmailFallback.trim();
  return null;
};

const resolveTelegramChatId = async (
  env: SubmitLeadEnv,
  clientLeadsTelegram?: string,
): Promise<{ chatId: string | null; hint?: string }> => {
  if (clientLeadsTelegram) {
    const fromClient = normalizeTelegramChatId(clientLeadsTelegram);
    if (fromClient) return { chatId: fromClient };
  }

  const settings = await readCmsSettings(env);
  const fromDb = settings?.leadsTelegram ? normalizeTelegramChatId(settings.leadsTelegram) : null;
  if (fromDb) return { chatId: fromDb };

  if (env.telegramChatFallback) {
    const fromEnv = normalizeTelegramChatId(env.telegramChatFallback);
    if (fromEnv) return { chatId: fromEnv };
  }

  const token = env.telegramBotToken?.trim();
  if (token) {
    const fromUpdates = await resolveTelegramChatFromUpdates(token);
    if (fromUpdates) return { chatId: fromUpdates };
    return {
      chatId: null,
      hint: "Telegram: откройте бота в Telegram и нажмите «Start» (/start), либо укажите TELEGRAM_CHAT_ID / chat_id в CMS.",
    };
  }

  return { chatId: null };
};

const storeLead = async (env: SubmitLeadEnv, submission: LeadSubmission, recipientEmail: string) => {
  if (!env.supabaseUrl || !env.supabaseServiceKey) return false;

  const supabase = createClient(env.supabaseUrl, env.supabaseServiceKey);
  const { error } = await supabase.from("cms_leads").insert({
    source: submission.source,
    contact: submission.contact,
    context: submission.context ?? {},
    page_url: submission.pageUrl ?? null,
    recipient_email: recipientEmail,
  });

  if (error) {
    throw new Error(
      error.message.includes("cms_leads")
        ? "Таблица cms_leads не найдена. Примените миграции Supabase."
        : error.message,
    );
  }

  return true;
};

const sendViaResend = async (
  env: SubmitLeadEnv,
  to: string,
  subject: string,
  text: string,
  html: string,
  replyTo?: string,
) => {
  const apiKey = env.resendApiKey?.trim();
  if (!apiKey) {
    throw new Error("RESEND_API_KEY не настроен. Добавьте его в .env.local и перезапустите npm run dev.");
  }

  const from = env.resendFrom?.trim() || "PKMOTORS <onboarding@resend.dev>";

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject,
      text,
      html,
      ...(replyTo ? { reply_to: replyTo } : env.resendReplyTo ? { reply_to: env.resendReplyTo } : {}),
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(formatDeliveryError(detail || "Resend вернул ошибку."));
  }
};

const sendViaTelegram = async (env: SubmitLeadEnv, chatId: string, text: string) => {
  const token = env.telegramBotToken?.trim();
  if (!token) {
    throw new Error(
      "TELEGRAM_BOT_TOKEN не настроен. Добавьте в .env.local (локально) или telegram_bot_token в api/config.php.",
    );
  }
  await sendTelegramLeadMessage(token, chatId, text);
};

export const processLeadSubmission = async (body: unknown, env: SubmitLeadEnv): Promise<SubmitLeadResult> => {
  const submission = parseLeadSubmission(body);
  if (!submission) return { ok: false, status: 400, error: "Некорректные данные заявки." };
  if (submission.website?.trim()) return { ok: true, emailSent: true, telegramSent: true };

  const emailEnabled = await resolveLeadsEmailEnabled(env, submission.leadsEmailEnabled);
  const telegramEnabled = await resolveLeadsTelegramEnabled(env, submission.leadsTelegramEnabled);

  const recipient = emailEnabled ? await resolveRecipientEmail(env, submission.leadsEmail) : null;
  const telegramToken = env.telegramBotToken?.trim() ?? "";
  const telegramResolved = telegramEnabled
    ? await resolveTelegramChatId(env, submission.leadsTelegram)
    : { chatId: null as string | null };
  const telegramChat = telegramResolved.chatId;
  const telegramReady = telegramEnabled && telegramToken !== "" && Boolean(telegramChat);

  if (!emailEnabled && !telegramEnabled) {
    let stored = false;
    try {
      stored = await storeLead(env, submission, "disabled");
    } catch (storeError) {
      console.warn("[submit-lead] store skipped:", storeError);
    }
    return { ok: true, stored, emailSent: false, telegramSent: false };
  }

  if (!recipient && !telegramReady) {
    if (telegramEnabled && !telegramToken) {
      return {
        ok: false,
        status: 503,
        error: emailEnabled
          ? "Укажите Email администратора в CMS или задайте TELEGRAM_BOT_TOKEN / telegram_bot_token."
          : "Задайте TELEGRAM_BOT_TOKEN в .env.local (или telegram_bot_token в api/config.php). Затем откройте бота и нажмите Start.",
      };
    }
    if (telegramEnabled && telegramToken && !telegramChat) {
      return {
        ok: false,
        status: 503,
        error:
          telegramResolved.hint ??
          "Telegram: откройте бота и нажмите «Start» (/start), либо укажите chat_id.",
      };
    }
    return {
      ok: false,
      status: 503,
      error: emailEnabled
        ? "Укажите Email администратора в CMS (Контент → Заявки с форм)."
        : "Настройте доставку заявок: email в CMS или TELEGRAM_BOT_TOKEN.",
    };
  }

  const brandName = env.brandName?.trim() || "PKMOTORS";
  const email = buildLeadEmail(submission, brandName);
  const replyTo =
    submission.contact.email && isEmail(submission.contact.email) ? submission.contact.email : undefined;

  let stored = false;
  try {
    stored = await storeLead(env, submission, recipient ?? "telegram-only");
  } catch (storeError) {
    console.warn("[submit-lead] store skipped:", storeError);
  }

  let emailSent = false;
  let telegramSent = false;
  const errors: string[] = [];

  if (recipient) {
    try {
      await sendViaResend(env, recipient, email.subject, email.text, email.html, replyTo);
      emailSent = true;
    } catch (error) {
      errors.push(error instanceof Error ? error.message : "Ошибка Resend.");
    }
  }

  if (telegramEnabled && telegramToken && telegramChat) {
    try {
      await sendViaTelegram(env, telegramChat, email.text);
      telegramSent = true;
    } catch (error) {
      errors.push(error instanceof Error ? error.message : "Ошибка Telegram.");
    }
  } else if (telegramEnabled && telegramToken && !telegramChat && telegramResolved.hint) {
    errors.push(telegramResolved.hint);
  } else if (telegramEnabled && !telegramToken) {
    errors.push("TELEGRAM_BOT_TOKEN не задан.");
  }

  if (emailSent || telegramSent) {
    const telegramWarning =
      telegramEnabled && !telegramSent
        ? formatDeliveryError(
            errors.find((item) => item.toLowerCase().includes("telegram") || item.includes("TELEGRAM")) ??
              errors[errors.length - 1] ??
              "Telegram не отправлен. Проверьте TELEGRAM_BOT_TOKEN и что вы нажали Start у бота.",
          )
        : undefined;
    return { ok: true, stored, emailSent, telegramSent, telegramWarning };
  }

  return {
    ok: false,
    status: 503,
    emailSent: false,
    telegramSent: false,
    error: errors.map(formatDeliveryError)[0] ?? "Не удалось отправить заявку.",
  };
};

export const envFromProcess = (): SubmitLeadEnv => ({
  supabaseUrl: process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL,
  supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  resendApiKey: process.env.RESEND_API_KEY,
  resendFrom: process.env.RESEND_FROM,
  resendReplyTo: process.env.RESEND_REPLY_TO,
  telegramBotToken: process.env.TELEGRAM_BOT_TOKEN,
  telegramChatFallback: process.env.TELEGRAM_CHAT_ID,
  leadsEmailFallback: process.env.LEADS_EMAIL,
  brandName: process.env.BRAND_NAME,
});
