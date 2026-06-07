export type PhoneCountry = {
  id: string;
  label: string;
  shortLabel: string;
  /** ISO 3166-1 alpha-2 для flagcdn.com */
  flagCode: string;
  dial: string;
  placeholder: string;
};

export const PHONE_COUNTRIES: PhoneCountry[] = [
  { id: "kz", label: "Казахстан", shortLabel: "KZ", flagCode: "kz", dial: "+7", placeholder: "700 000 00 00" },
  { id: "by", label: "Беларусь", shortLabel: "BY", flagCode: "by", dial: "+375", placeholder: "29 123 45 67" },
  { id: "ru", label: "Россия", shortLabel: "RU", flagCode: "ru", dial: "+7", placeholder: "999 123 45 67" },
  { id: "uz", label: "Узбекистан", shortLabel: "UZ", flagCode: "uz", dial: "+998", placeholder: "90 123 45 67" },
  { id: "pl", label: "Польша", shortLabel: "PL", flagCode: "pl", dial: "+48", placeholder: "512 345 678" },
  { id: "de", label: "Германия", shortLabel: "DE", flagCode: "de", dial: "+49", placeholder: "151 23456789" },
  { id: "ae", label: "ОАЭ", shortLabel: "AE", flagCode: "ae", dial: "+971", placeholder: "50 123 4567" },
  { id: "us", label: "США", shortLabel: "US", flagCode: "us", dial: "+1", placeholder: "202 555 0123" },
];

export const getPhoneCountryFlagUrl = (flagCode: string) => `https://flagcdn.com/${flagCode}.svg`;

export const DEFAULT_PHONE_COUNTRY_ID = "kz";

const REGION_TO_PHONE_COUNTRY: Record<string, string> = {
  KZ: "kz",
  BY: "by",
  RU: "ru",
  UZ: "uz",
  PL: "pl",
  DE: "de",
  AE: "ae",
  US: "us",
};

const TIMEZONE_TO_PHONE_COUNTRY: Record<string, string> = {
  "Asia/Almaty": "kz",
  "Asia/Qyzylorda": "kz",
  "Asia/Aqtobe": "kz",
  "Asia/Aqtau": "kz",
  "Asia/Oral": "kz",
  "Europe/Minsk": "by",
  "Europe/Moscow": "ru",
  "Europe/Kaliningrad": "ru",
  "Europe/Samara": "ru",
  "Asia/Yekaterinburg": "ru",
  "Asia/Omsk": "ru",
  "Asia/Novosibirsk": "ru",
  "Asia/Krasnoyarsk": "ru",
  "Asia/Irkutsk": "ru",
  "Asia/Yakutsk": "ru",
  "Asia/Vladivostok": "ru",
  "Asia/Magadan": "ru",
  "Asia/Kamchatka": "ru",
  "Asia/Tashkent": "uz",
  "Asia/Samarkand": "uz",
  "Europe/Warsaw": "pl",
  "Europe/Berlin": "de",
  "Asia/Dubai": "ae",
  "America/New_York": "us",
  "America/Chicago": "us",
  "America/Denver": "us",
  "America/Los_Angeles": "us",
  "America/Phoenix": "us",
};

const regionFromLanguage = (language: string): string | undefined => {
  const parts = language.trim().split("-");
  if (parts.length < 2) return undefined;
  return parts[parts.length - 1]?.toUpperCase();
};

/** Подбирает код страны телефона по языку/региону и часовому поясу браузера. */
export const detectUserRegionCountryId = (): string | undefined => {
  if (typeof navigator === "undefined") return undefined;

  const languages = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const language of languages) {
    const region = regionFromLanguage(language);
    if (region && REGION_TO_PHONE_COUNTRY[region]) {
      return REGION_TO_PHONE_COUNTRY[region];
    }
  }

  try {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (timeZone && TIMEZONE_TO_PHONE_COUNTRY[timeZone]) {
      return TIMEZONE_TO_PHONE_COUNTRY[timeZone];
    }
  } catch {
    /* ignore */
  }

  return undefined;
};

/** Подбирает код страны телефона по языку/региону и часовому поясу браузера. */
export const detectPhoneCountryId = (): string => detectUserRegionCountryId() ?? DEFAULT_PHONE_COUNTRY_ID;

export const getPhoneCountry = (id: string) =>
  PHONE_COUNTRIES.find((country) => country.id === id) ?? PHONE_COUNTRIES[0];

export const formatFullPhone = (countryId: string, local: string) => {
  const country = getPhoneCountry(countryId);
  const digits = local.replace(/\D/g, "");
  if (!digits) return "";
  return `${country.dial}${digits}`;
};

export const isValidLocalPhone = (local: string) => local.replace(/\D/g, "").length >= 7;
