import type { CmsContent } from "./types";

export type CmsContentChange = {
  path: string;
  label: string;
  before: string;
  after: string;
};

/** Site-content slices edited in Admin → «Контент сайта» (not car listings). */
export type CmsSiteContentSlice = Pick<
  CmsContent,
  | "siteSettings"
  | "navigation"
  | "mobileStickyCta"
  | "hero"
  | "sectionHeadings"
  | "contacts"
  | "countries"
  | "calculator"
>;

const FIELD_LABELS: Record<string, string> = {
  siteSettings: "Настройки сайта",
  brandName: "Название бренда",
  brandTagline: "Подпись бренда",
  phone: "Телефон",
  phoneHref: "Ссылка телефона",
  email: "Email",
  leadsEmail: "Email заявок",
  leadsEmailEnabled: "Отправка на email",
  leadsTelegram: "Telegram заявок",
  leadsTelegramEnabled: "Отправка в Telegram",
  chatEnabled: "Виджет чата",
  telegram: "Telegram",
  telegramHref: "Ссылка Telegram",
  whatsappLabel: "WhatsApp (текст)",
  whatsappHref: "WhatsApp (ссылка)",
  address: "Адрес",
  footerIntro: "Текст подвала",
  footerColumns: "Колонки подвала",
  legalLinks: "Юридические ссылки",
  navigation: "Навигация",
  mobileStickyCta: "Мобильная CTA",
  hero: "Первый экран",
  image: "Изображение",
  imageAlt: "Alt изображения",
  eyebrow: "Метка",
  headline: "Заголовок",
  subhead: "Описание",
  primaryCta: "Основная кнопка",
  secondaryCta: "Вторичная кнопка",
  label: "Текст",
  href: "Ссылка",
  visible: "Видимость",
  sortOrder: "Порядок",
  sectionHeadings: "Заголовки секций",
  cars: "Примеры авто",
  inventory: "Авто в наличии",
  kicker: "Метка секции",
  heading: "Заголовок",
  contacts: "Контакты",
  intro: "Описание",
  infoPhoneTitle: "Подпись телефона",
  infoWhatsappTitle: "Подпись WhatsApp",
  infoTelegramTitle: "Подпись Telegram",
  infoEmailTitle: "Подпись Email",
  officeLabel: "Подпись офиса",
  office: "Офис",
  hoursLabel: "Подпись часов",
  hours: "Часы работы",
  countryLabel: "Поле страны",
  countryPlaceholder: "Placeholder страны",
  budgetLabel: "Поле бюджета",
  budgetPlaceholder: "Placeholder бюджета",
  commentLabel: "Поле комментария",
  submitLabel: "Кнопка формы",
  successTitle: "Текст после отправки",
  successText: "Описание после отправки",
  countries: "Регионы",
  flag: "Флаг",
  name: "Название",
  description: "Описание",
  catalogIntro: "Текст каталога",
  benefitsIntro: "Ввод преимуществ",
  benefits: "Преимущества",
  brands: "Бренды",
  published: "Опубликовано",
  calculatorEnabled: "В калькуляторе",
  calculatorDefaultCurrency: "Валюта по умолчанию",
  calculatorSettings: "Настройки калькулятора страны",
  calculator: "Калькулятор",
  preferentialCustomsLabel: "Льготная растаможка (текст)",
  preferentialCustomsMultiplier: "Множитель льготы",
  electricPercentRate: "Электро: %",
  electricMinRatePerCm3: "Электро: мин. EUR/см³",
  electricWarning: "Предупреждение (электро)",
  hybridWarning: "Предупреждение (гибрид)",
  eurUsdRate: "Курс EUR/USD",
  utilFeeIndividualUpTo3YearsByn: "Утильсбор до 3 лет",
  utilFeeIndividualOver3YearsByn: "Утильсбор свыше 3 лет",
  utilFeeLegalEntityMessage: "Сообщение для юрлиц",
  utilFeeDocumentsWarning: "Предупреждение по документам",
  bynUsdRate: "Курс BYN/USD",
  transferPercent: "% перевода",
  transferFixedUsd: "Фикс. перевод USD",
  deliveryUsd: "Доставка USD",
  addons: "Доп. услуги",
  title: "Заголовок",
  text: "Текст",
  priceUsd: "Цена USD",
  enabled: "Включено",
  id: "ID",
};

export const pickSiteContentSlice = (content: CmsContent): CmsSiteContentSlice => ({
  siteSettings: content.siteSettings,
  navigation: content.navigation,
  mobileStickyCta: content.mobileStickyCta,
  hero: content.hero,
  sectionHeadings: content.sectionHeadings,
  contacts: content.contacts,
  countries: content.countries,
  calculator: content.calculator,
});

export const applySiteContentSlice = (content: CmsContent, slice: CmsSiteContentSlice): CmsContent => ({
  ...content,
  ...slice,
});

export const isSiteContentDirty = (saved: CmsContent, draft: CmsContent): boolean =>
  JSON.stringify(pickSiteContentSlice(saved)) !== JSON.stringify(pickSiteContentSlice(draft));

const formatValue = (value: unknown): string => {
  if (value === null || value === undefined) return "—";
  if (typeof value === "boolean") return value ? "да" : "нет";
  if (typeof value === "number") return String(value);
  if (typeof value === "string") return value.trim() === "" ? "(пусто)" : value;
  if (Array.isArray(value)) {
    if (value.length === 0) return "(пусто)";
    if (value.every((item) => typeof item === "string" || typeof item === "number")) {
      return value.join(", ");
    }
    return JSON.stringify(value, null, 0);
  }
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
};

const segmentLabel = (segment: string): string => {
  if (/^\d+$/.test(segment)) return `#${Number(segment) + 1}`;
  return FIELD_LABELS[segment] ?? segment;
};

const pathLabel = (path: string): string =>
  path
    .split(".")
    .filter(Boolean)
    .map(segmentLabel)
    .join(" → ");

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value);

const walkDiff = (before: unknown, after: unknown, path: string, out: CmsContentChange[]) => {
  if (Object.is(before, after)) return;

  if (Array.isArray(before) || Array.isArray(after)) {
    const beforeArr = Array.isArray(before) ? before : [];
    const afterArr = Array.isArray(after) ? after : [];
    const max = Math.max(beforeArr.length, afterArr.length);
    const bothPrimitiveLists =
      beforeArr.every((item) => item === null || ["string", "number", "boolean"].includes(typeof item)) &&
      afterArr.every((item) => item === null || ["string", "number", "boolean"].includes(typeof item));

    if (bothPrimitiveLists || max === 0) {
      const beforeText = formatValue(beforeArr);
      const afterText = formatValue(afterArr);
      if (beforeText !== afterText) {
        out.push({ path, label: pathLabel(path), before: beforeText, after: afterText });
      }
      return;
    }

    for (let index = 0; index < max; index += 1) {
      walkDiff(beforeArr[index], afterArr[index], path ? `${path}.${index}` : String(index), out);
    }
    return;
  }

  if (isPlainObject(before) || isPlainObject(after)) {
    const beforeObj = isPlainObject(before) ? before : {};
    const afterObj = isPlainObject(after) ? after : {};
    const keys = Array.from(new Set([...Object.keys(beforeObj), ...Object.keys(afterObj)])).sort();
    for (const key of keys) {
      walkDiff(beforeObj[key], afterObj[key], path ? `${path}.${key}` : key, out);
    }
    return;
  }

  const beforeText = formatValue(before);
  const afterText = formatValue(after);
  if (beforeText === afterText) return;
  out.push({ path, label: pathLabel(path), before: beforeText, after: afterText });
};

export const buildCmsContentDiff = (before: CmsContent, after: CmsContent): CmsContentChange[] => {
  const changes: CmsContentChange[] = [];
  walkDiff(pickSiteContentSlice(before), pickSiteContentSlice(after), "", changes);
  return changes;
};
