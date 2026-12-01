import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const ALLOWED_SOURCES = new Set(["calculator", "vip_calculator", "contacts", "in_stock_booking", "chat"]);

const SOURCE_TITLES: Record<string, string> = {
  calculator: "Калькулятор — новая заявка",
  vip_calculator: "VIP-калькулятор США — новая заявка",
  contacts: "Контакты — новая заявка",
  in_stock_booking: "Бронирование авто в наличии",
  chat: "Чат-виджет — новое сообщение",
};

const SOURCE_SECTIONS: Record<string, string> = {
  calculator: "Калькулятор стоимости под ключ",
  vip_calculator: "Калькулятор доставки из США",
  contacts: "Форма на главной / контакты",
  in_stock_booking: "Модальное окно «Забронировать»",
  chat: "Виджет чата",
};

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

type CmsSiteSettings = {
  leadsEmail?: string;
  email?: string;
  leadsTelegram?: string;
  leadsEmailEnabled?: boolean;
  leadsTelegramEnabled?: boolean;
};

const readCmsSettings = async (supabase: ReturnType<typeof createClient>): Promise<CmsSiteSettings | null> => {
  const { data } = await supabase.from("cms_content").select("content").eq("id", "main").maybeSingle();
  if (!data?.content || typeof data.content !== "object") return null;
  return (data.content as { siteSettings?: CmsSiteSettings }).siteSettings ?? null;
};

const resolveLeadsEmailEnabled = async (
  supabase: ReturnType<typeof createClient>,
  clientValue?: boolean,
): Promise<boolean> => {
  if (typeof clientValue === "boolean") return clientValue;
  const settings = await readCmsSettings(supabase);
  if (typeof settings?.leadsEmailEnabled === "boolean") return settings.leadsEmailEnabled;
  return true;
};

const resolveLeadsTelegramEnabled = async (
  supabase: ReturnType<typeof createClient>,
  clientValue?: boolean,
): Promise<boolean> => {
  if (typeof clientValue === "boolean") return clientValue;
  const settings = await readCmsSettings(supabase);
  if (typeof settings?.leadsTelegramEnabled === "boolean") return settings.leadsTelegramEnabled;
  return true;
};

const resolveRecipient = async (
  supabase: ReturnType<typeof createClient>,
  clientLeadsEmail?: string,
): Promise<string | null> => {
  const settings = await readCmsSettings(supabase);

  const fromDb = settings?.leadsEmail?.trim() || settings?.email?.trim();
  if (fromDb && isEmail(fromDb)) return fromDb;

  if (clientLeadsEmail && isEmail(clientLeadsEmail)) return clientLeadsEmail.trim();

  const envFallback = Deno.env.get("LEADS_EMAIL")?.trim();
  if (envFallback && isEmail(envFallback)) return envFallback;

  return null;
};

const normalizeTelegramChatId = (value: unknown): string | null => {
  if (value === null || value === undefined) return null;
  let trimmed = String(value).trim().replace(/\s+/g, "");
  if (!trimmed) return null;
  if (/^--\d+$/.test(trimmed)) trimmed = trimmed.slice(1);
  if (trimmed.startsWith("@") || /^-?\d+$/.test(trimmed)) return trimmed;
  const tmeMatch = trimmed.match(/(?:https?:\/\/)?t\.me\/([A-Za-z0-9_]+)/i);
  if (tmeMatch?.[1]) return `@${tmeMatch[1]}`;
  if (/^[A-Za-z0-9_]{3,}$/.test(trimmed)) return `@${trimmed}`;
  return trimmed;
};

const resolveTelegramChatFromUpdates = async (token: string): Promise<string | null> => {
  const response = await fetch(
    `https://api.telegram.org/bot${encodeURIComponent(token)}/getUpdates?limit=100&allowed_updates=${encodeURIComponent('["message","my_chat_member"]')}`,
  );
  const payload = (await response.json()) as {
    ok?: boolean;
    result?: Array<{
      message?: { chat?: { id?: number | string; type?: string } };
      my_chat_member?: { chat?: { id?: number | string; type?: string } };
    }>;
  };
  if (!response.ok || !payload.ok || !Array.isArray(payload.result)) return null;

  let privateId: string | null = null;
  let anyId: string | null = null;
  for (const update of [...payload.result].reverse()) {
    const chat = update.message?.chat ?? update.my_chat_member?.chat;
    if (chat?.id === undefined || chat?.id === null) continue;
    const id = String(chat.id);
    if (!anyId) anyId = id;
    if (chat.type === "private") {
      privateId = id;
      break;
    }
  }
  return privateId ?? anyId;
};

const resolveTelegramChat = async (
  supabase: ReturnType<typeof createClient>,
  clientLeadsTelegram?: unknown,
): Promise<{ chatId: string | null; hint?: string }> => {
  if (clientLeadsTelegram !== undefined && clientLeadsTelegram !== null && String(clientLeadsTelegram).trim()) {
    const fromClient = normalizeTelegramChatId(clientLeadsTelegram);
    if (fromClient) return { chatId: fromClient };
  }

  const { data } = await supabase.from("cms_content").select("content").eq("id", "main").maybeSingle();
  const settings = (data?.content as { siteSettings?: { leadsTelegram?: string } } | undefined)?.siteSettings;
  const fromDb = settings?.leadsTelegram ? normalizeTelegramChatId(settings.leadsTelegram) : null;
  if (fromDb) return { chatId: fromDb };

  const envFallback = Deno.env.get("TELEGRAM_CHAT_ID")?.trim();
  if (envFallback) {
    const fromEnv = normalizeTelegramChatId(envFallback);
    if (fromEnv) return { chatId: fromEnv };
  }

  const token = Deno.env.get("TELEGRAM_BOT_TOKEN")?.trim();
  if (token) {
    const fromUpdates = await resolveTelegramChatFromUpdates(token);
    if (fromUpdates) return { chatId: fromUpdates };
    return {
      chatId: null,
      hint: "Telegram: откройте бота в Telegram и нажмите «Start» (/start), либо задайте TELEGRAM_CHAT_ID.",
    };
  }

  return { chatId: null };
};

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const buildEmail = (
  source: string,
  contact: Record<string, unknown>,
  context: Record<string, unknown>,
  pageUrl: string | undefined,
  brandName: string,
) => {
  const title = SOURCE_TITLES[source] ?? "Новая заявка";
  const section = SOURCE_SECTIONS[source] ?? source;
  const subject = `${title} | ${brandName}`;
  const date = new Date().toLocaleString("ru-RU", { timeZone: "Europe/Minsk" });

  const textLines = [title, `Источник: ${section}`, `Дата: ${date}`];
  if (pageUrl) textLines.push(`Страница: ${pageUrl}`);

  const contactRows: [string, string][] = [];
  for (const [label, key] of [
    ["Имя", "name"],
    ["Email", "email"],
    ["Телефон", "phone"],
    ["Telegram / WhatsApp", "messenger"],
  ] as const) {
    const value = contact[key];
    if (typeof value === "string" && value.trim()) contactRows.push([label, value.trim()]);
  }

  if (contactRows.length > 0) {
    textLines.push("", "Контакты клиента");
    for (const [label, value] of contactRows) textLines.push(`${label}: ${value}`);
  }

  const contextRows = Object.entries(context).filter(
    ([, value]) => value !== null && value !== undefined && value !== "",
  );
  if (contextRows.length > 0) {
    textLines.push("", "Детали заявки");
    for (const [key, value] of contextRows) textLines.push(`${key}: ${String(value)}`);
  }

  const text = textLines.join("\n");
  let html = `<div style="font-family:Arial,sans-serif;line-height:1.5;color:#222;max-width:640px;">`;
  html += `<p style="margin:0 0 8px;font-size:18px;font-weight:700;">${escapeHtml(title)}</p>`;
  html += `<p style="margin:0 0 16px;color:#666;font-size:14px;">${escapeHtml(section)} · ${escapeHtml(date)}</p>`;
  if (pageUrl) html += `<p style="margin:0 0 16px;font-size:13px;"><a href="${escapeHtml(pageUrl)}">${escapeHtml(pageUrl)}</a></p>`;

  const renderTable = (title: string, rows: [string, string][]) => {
    if (rows.length === 0) return "";
    let table = `<h2 style="margin:24px 0 8px;font-size:16px;">${escapeHtml(title)}</h2><table style="width:100%;border-collapse:collapse;">`;
    for (const [label, value] of rows) {
      table += `<tr><td style="padding:8px;border:1px solid #e8e8e8;background:#fafafa;width:38%;font-weight:600;">${escapeHtml(label)}</td>`;
      table += `<td style="padding:8px;border:1px solid #e8e8e8;">${escapeHtml(value)}</td></tr>`;
    }
    return `${table}</table>`;
  };

  html += renderTable("Контакты клиента", contactRows);
  html += renderTable(
    "Детали заявки",
    contextRows.map(([key, value]) => [key, String(value)]),
  );
  html += `<p style="margin:28px 0 0;color:#999;font-size:12px;">Письмо с сайта ${escapeHtml(brandName)}</p></div>`;

  return { subject, text, html };
};

const sendViaResend = async (to: string, subject: string, text: string, html: string, replyTo?: string) => {
  const apiKey = Deno.env.get("RESEND_API_KEY")?.trim();
  if (!apiKey) {
    throw new Error("RESEND_API_KEY не задан в Supabase Edge Function → Secrets.");
  }

  const from = Deno.env.get("RESEND_FROM")?.trim() || "PKMOTORS <onboarding@resend.dev>";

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
      ...(replyTo ? { reply_to: replyTo } : {}),
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || "Resend вернул ошибку.");
  }
};

const sendViaTelegram = async (chatId: string, text: string) => {
  const token = Deno.env.get("TELEGRAM_BOT_TOKEN")?.trim();
  if (!token) throw new Error("TELEGRAM_BOT_TOKEN не задан в Secrets.");

  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text: text.slice(0, 4000), disable_web_page_preview: true }),
  });

  const payload = (await response.json()) as { ok?: boolean; description?: string };
  if (!response.ok || !payload.ok) {
    const description = payload.description ?? "Telegram API вернул ошибку.";
    if (/bot was kicked|kicked from/i.test(description)) {
      throw new Error("Telegram: бота удалили из чата. Добавьте снова и нажмите Start (личка) или назначьте админом.");
    }
    throw new Error(description);
  }
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const body = await req.json();
    const source = body?.source;
    if (typeof source !== "string" || !ALLOWED_SOURCES.has(source)) {
      return json({ error: "Некорректные данные заявки." }, 400);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    if (!serviceKey) {
      return json({ error: "SUPABASE_SERVICE_ROLE_KEY не задан в Secrets." }, 503);
    }

    const supabase = createClient(supabaseUrl, serviceKey);

    const emailEnabled = await resolveLeadsEmailEnabled(supabase, body.leadsEmailEnabled);
    const telegramEnabled = await resolveLeadsTelegramEnabled(supabase, body.leadsTelegramEnabled);

    const recipient = emailEnabled ? await resolveRecipient(supabase, body.leadsEmail) : null;
    const telegramToken = Deno.env.get("TELEGRAM_BOT_TOKEN")?.trim() ?? "";
    const telegramResolved = telegramEnabled
      ? await resolveTelegramChat(supabase, body.leadsTelegram)
      : { chatId: null as string | null };
    const telegramChat = telegramResolved.chatId;
    const telegramReady = telegramEnabled && telegramToken !== "" && Boolean(telegramChat);

    const contact = (body.contact ?? {}) as Record<string, unknown>;
    const context = (body.context ?? {}) as Record<string, unknown>;

    if (!emailEnabled && !telegramEnabled) {
      await supabase.from("cms_leads").insert({
        source,
        contact,
        context,
        page_url: body.pageUrl ?? null,
        recipient_email: "disabled",
      });
      return json({ ok: true, stored: true, emailSent: false, telegramSent: false });
    }

    if (!recipient && !telegramReady) {
      if (telegramEnabled && !telegramToken) {
        return json(
          {
            error: emailEnabled
              ? "Укажите Email в CMS/Secrets или задайте TELEGRAM_BOT_TOKEN."
              : "Задайте TELEGRAM_BOT_TOKEN в Secrets, затем откройте бота и нажмите Start.",
          },
          503,
        );
      }
      if (telegramEnabled && telegramToken && !telegramChat) {
        return json(
          {
            error:
              telegramResolved.hint ??
              "Telegram: откройте бота и нажмите «Start» (/start), либо задайте TELEGRAM_CHAT_ID.",
          },
          503,
        );
      }
      return json(
        {
          error: emailEnabled
            ? "Укажите Email администратора в CMS (или LEADS_EMAIL в Secrets)."
            : "Настройте TELEGRAM_BOT_TOKEN в Secrets.",
        },
        503,
      );
    }

    let stored = false;
    try {
      const { error: insertError } = await supabase.from("cms_leads").insert({
        source,
        contact,
        context,
        page_url: body.pageUrl ?? null,
        recipient_email: recipient ?? "telegram-only",
      });
      if (insertError) {
        console.error("cms_leads insert:", insertError.message);
      } else {
        stored = true;
      }
    } catch (insertError) {
      console.error("cms_leads insert:", insertError);
    }

    const brandName = Deno.env.get("BRAND_NAME")?.trim() || "PKMOTORS";
    const email = buildEmail(source, contact, context, body.pageUrl, brandName);
    const replyTo =
      typeof contact.email === "string" && isEmail(contact.email) ? contact.email.trim() : undefined;

    let emailSent = false;
    let telegramSent = false;
    const errors: string[] = [];

    if (recipient) {
      try {
        await sendViaResend(recipient, email.subject, email.text, email.html, replyTo);
        emailSent = true;
      } catch (error) {
        errors.push(error instanceof Error ? error.message : "Resend error");
      }
    }

    if (telegramEnabled && telegramToken && telegramChat) {
      try {
        await sendViaTelegram(telegramChat, email.text);
        telegramSent = true;
      } catch (error) {
        errors.push(error instanceof Error ? error.message : "Telegram error");
      }
    } else if (telegramEnabled && telegramToken && !telegramChat && telegramResolved.hint) {
      errors.push(telegramResolved.hint);
    } else if (telegramEnabled && !telegramToken) {
      errors.push("TELEGRAM_BOT_TOKEN не задан в Secrets.");
    }

    if (emailSent || telegramSent) {
      return json({
        ok: true,
        stored,
        emailSent,
        telegramSent,
        ...(telegramEnabled && !telegramSent
          ? { telegramWarning: errors[errors.length - 1] ?? "Telegram не отправлен." }
          : {}),
      });
    }

    const primaryError = errors[0] ?? "Не удалось отправить заявку.";
    return json(
      {
        ok: false,
        error: primaryError,
        stored,
        emailSent: false,
        telegramSent: false,
      },
      503,
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Ошибка отправки заявки.";
    return json({ ok: false, error: message, emailSent: false, telegramSent: false }, 500);
  }
});
