import { type LeadContact, type LeadEmailContent, type LeadSource, type LeadSubmission } from "./types";

const SOURCE_TITLES: Record<LeadSource, string> = {
  calculator: "Калькулятор — новая заявка",
  vip_calculator: "VIP-калькулятор США — новая заявка",
  contacts: "Контакты — новая заявка",
  in_stock_booking: "Бронирование авто в наличии",
  chat: "Чат-виджет — новое сообщение",
};

const SOURCE_SECTIONS: Record<LeadSource, string> = {
  calculator: "Калькулятор стоимости под ключ",
  vip_calculator: "Калькулятор доставки из США",
  contacts: "Форма на главной / контакты",
  in_stock_booking: "Модальное окно «Забронировать»",
  chat: "Виджет чата",
};

const formatValue = (value: unknown): string => {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Да" : "Нет";
  return String(value);
};

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const contactRows = (contact: LeadContact): [string, string][] => {
  const rows: [string, string][] = [];
  if (contact.name?.trim()) rows.push(["Имя", contact.name.trim()]);
  if (contact.email?.trim()) rows.push(["Email", contact.email.trim()]);
  if (contact.phone?.trim()) rows.push(["Телефон", contact.phone.trim()]);
  if (contact.messenger?.trim()) rows.push(["Telegram / WhatsApp", contact.messenger.trim()]);
  return rows;
};

const contextRows = (context: Record<string, unknown>): [string, string][] =>
  Object.entries(context)
    .filter(([, value]) => value !== null && value !== undefined && value !== "")
    .map(([key, value]) => [key, formatValue(value)]);

const buildSection = (title: string, rows: [string, string][], textLines: string[], htmlParts: string[]) => {
  if (rows.length === 0) return;
  textLines.push("", title, "—".repeat(Math.min(title.length, 40)));
  htmlParts.push(`<h2 style="margin:24px 0 8px;font-size:16px;color:#111;">${escapeHtml(title)}</h2>`);
  htmlParts.push('<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;">');
  for (const [label, value] of rows) {
    textLines.push(`${label}: ${value}`);
    htmlParts.push(`
      <tr>
        <td style="padding:8px 12px;border:1px solid #e8e8e8;background:#fafafa;width:38%;font-weight:600;vertical-align:top;">${escapeHtml(label)}</td>
        <td style="padding:8px 12px;border:1px solid #e8e8e8;vertical-align:top;">${escapeHtml(value)}</td>
      </tr>
    `);
  }
  htmlParts.push("</table>");
};

export const buildLeadEmail = (submission: LeadSubmission, brandName = "PKMOTORS"): LeadEmailContent => {
  const { source, contact, context = {}, pageUrl } = submission;
  const subject = `${SOURCE_TITLES[source]} | ${brandName}`;
  const textLines: string[] = [
    SOURCE_TITLES[source],
    `Источник: ${SOURCE_SECTIONS[source]}`,
    `Дата: ${new Date().toLocaleString("ru-RU", { timeZone: "Europe/Minsk" })}`,
  ];
  if (pageUrl) textLines.push(`Страница: ${pageUrl}`);

  const htmlParts: string[] = [
    `<div style="font-family:Arial,Helvetica,sans-serif;line-height:1.5;color:#222;max-width:640px;">`,
    `<p style="margin:0 0 8px;font-size:18px;font-weight:700;">${escapeHtml(SOURCE_TITLES[source])}</p>`,
    `<p style="margin:0 0 16px;color:#666;font-size:14px;">${escapeHtml(SOURCE_SECTIONS[source])}</p>`,
    `<p style="margin:0 0 20px;color:#666;font-size:13px;">${escapeHtml(new Date().toLocaleString("ru-RU", { timeZone: "Europe/Minsk" }))}${pageUrl ? ` · <a href="${escapeHtml(pageUrl)}">${escapeHtml(pageUrl)}</a>` : ""}</p>`,
  ];

  buildSection("Контакты клиента", contactRows(contact), textLines, htmlParts);
  buildSection("Детали заявки", contextRows(context), textLines, htmlParts);

  htmlParts.push(`<p style="margin:28px 0 0;color:#999;font-size:12px;">Письмо отправлено автоматически с сайта ${escapeHtml(brandName)}.</p></div>`);

  return {
    subject,
    text: textLines.join("\n"),
    html: htmlParts.join("\n"),
  };
};
