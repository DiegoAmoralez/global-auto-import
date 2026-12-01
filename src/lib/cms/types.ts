export const CMS_SCHEMA_VERSION = 2;

export type CmsRole = "admin" | "editor" | "viewer";
export type CmsSaveStatus = "idle" | "saving" | "saved" | "error";
export type CarCountry = "Корея" | "Китай" | "США" | "Европа" | "ОАЭ";
export type EngineType = "Бензин" | "Дизель" | "Гибрид" | "Электро";
export type DriveType = "Передний" | "Задний" | "Полный";
export type CarCondition = "Новый" | "С пробегом";

export type CmsUser = {
  id: string;
  name: string;
  username: string;
  passwordHash: string;
  role: CmsRole;
  createdAt: string;
  updatedAt: string;
};

export type CmsSession = {
  userId: string;
  token: string;
  createdAt: string;
};

export type CreateCmsUserInput = {
  name: string;
  username: string;
  password: string;
  role: CmsRole;
};

export type NavItem = {
  id: string;
  label: string;
  href: string;
  visible: boolean;
  sortOrder: number;
};

export type Cta = {
  label: string;
  href: string;
};

export type CarListing = {
  id: string;
  title: string;
  year: number;
  country: CarCountry;
  flag: string;
  priceAbroad: number;
  turnkey: number;
  mileage: number;
  engine: EngineType;
  drive?: DriveType;
  condition?: CarCondition;
  image: string;
  images?: string[];
  delivery: string;
  published: boolean;
  featured: boolean;
  /** Только для «Авто в наличии»: машина уже забронирована */
  booked: boolean;
  sortOrder: number;
};

export type RegionBenefit = {
  title: string;
  text: string;
};

export type CalculatorCurrency = "USD" | "EUR" | "KRW" | "CNY";

export type CalculatorAddonOption = {
  id: string;
  label: string;
  priceUsd: number;
  enabled: boolean;
  sortOrder: number;
};

export type CalculatorCountrySettings = {
  /** Процент за перевод от цены авто (0.07 = 7%) */
  transferPercent: number;
  /** Фиксированная часть комиссии за перевод, USD */
  transferFixedUsd: number;
  /** Доставка в Республику Беларусь, USD */
  deliveryUsd: number;
  addons: CalculatorAddonOption[];
};

/** Глобальные настройки калькулятора (одинаковые для всех стран покупки) */
export type CalculatorSettings = {
  /** Текст чекбокса льготной растаможки (РБ) */
  preferentialCustomsLabel: string;
  /** Итог таможни умножается на это число при включённой льготе (0.5 = платите половину) */
  preferentialCustomsMultiplier: number;
  /** Пошлина для электромобилей: % от таможенной стоимости */
  electricPercentRate: number;
  /** Пошлина для электромобилей: минимум EUR/см³ (0 — не применяется) */
  electricMinRatePerCm3: number;
  electricWarning: string;
  hybridWarning: string;
  /** 1 EUR = X USD */
  eurUsdRate: number;
  /** Утилизационный сбор РБ: физлицо, до 3 лет включительно, BYN */
  utilFeeIndividualUpTo3YearsByn: number;
  /** Утилизационный сбор РБ: физлицо, более 3 лет, BYN */
  utilFeeIndividualOver3YearsByn: number;
  /** Сообщение для юрлиц/ИП */
  utilFeeLegalEntityMessage: string;
  /** Предупреждение о максимальной ставке */
  utilFeeDocumentsWarning: string;
  /** 1 BYN = X USD */
  bynUsdRate: number;
};

export type ImportCountry = {
  id: "korea" | "china" | "usa" | "europe" | "uae";
  flag: string;
  name: string;
  image: string;
  description: string;
  /** Текст блока «Каталог по этой стране» */
  catalogIntro: string;
  benefitsIntro: string;
  benefits: RegionBenefit[];
  brands: string[];
  primaryCta: Cta;
  secondaryCta: Cta;
  published: boolean;
  /** Показывать страну в калькуляторе как «страна покупки» */
  calculatorEnabled: boolean;
  /** Валюта по умолчанию при выборе страны покупки */
  calculatorDefaultCurrency: CalculatorCurrency;
  /** Настройки расчёта для этой страны покупки (без стран доставки) */
  calculatorSettings: CalculatorCountrySettings;
  sortOrder: number;
};

export type CmsContent = {
  schemaVersion: number;
  updatedAt: string;
  siteSettings: {
    brandName: string;
    brandTagline: string;
    phone: string;
    phoneHref: string;
    email: string;
    /** Email администратора — на него уходят все заявки с форм сайта */
    leadsEmail: string;
    /** Включить отправку заявок на email */
    leadsEmailEnabled: boolean;
    /** Опциональный Telegram chat_id для заявок (@channel, -100…); пусто — личка с ботом после /start */
    leadsTelegram: string;
    /** Включить отправку заявок в Telegram-бот */
    leadsTelegramEnabled: boolean;
    /** Показывать виджет чата на сайте */
    chatEnabled: boolean;
    telegram: string;
    /** Полная ссылка на Telegram; если пусто — собирается из ника @username */
    telegramHref: string;
    /** Текст строки WhatsApp в блоке контактов */
    whatsappLabel: string;
    /** Ссылка wa.me/... ; пусто — строка WhatsApp скрыта */
    whatsappHref: string;
    address: string;
    footerIntro: string;
    /** Юридические реквизиты в подвале (РБ): УНП, юр. адрес, регистрация, статус, ОКЭД */
    footerLegalRequisites: string;
    footerColumns: { id: string; title: string; items: NavItem[] }[];
    legalLinks: NavItem[];
  };
  navigation: NavItem[];
  mobileStickyCta: Cta;
  hero: {
    image: string;
    imageAlt: string;
    eyebrow: string;
    headline: string;
    subhead: string;
    primaryCta: Cta;
    secondaryCta: Cta;
  };
  sectionHeadings: {
    cars: { kicker: string; heading: string };
    inventory: { kicker: string; heading: string };
  };
  contacts: {
    kicker: string;
    heading: string;
    intro: string;
    /** Подпись строки телефона в левой колонке */
    infoPhoneTitle: string;
    infoWhatsappTitle: string;
    infoTelegramTitle: string;
    infoEmailTitle: string;
    officeLabel: string;
    office: string;
    hoursLabel: string;
    hours: string;
    countryLabel: string;
    countryPlaceholder: string;
    budgetLabel: string;
    budgetPlaceholder: string;
    commentLabel: string;
    submitLabel: string;
    successTitle: string;
    successText: string;
  };
  cars: CarListing[];
  inventoryCars: CarListing[];
  countries: ImportCountry[];
  calculator: CalculatorSettings;
};
