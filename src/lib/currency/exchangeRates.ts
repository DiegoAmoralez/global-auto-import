export const CALCULATOR_CURRENCIES = ["USD", "EUR", "KRW", "CNY"] as const;

export type CalculatorCurrencyCode = (typeof CALCULATOR_CURRENCIES)[number];

/** Сколько USD за 1 единицу валюты (умножаем локальную цену на этот коэффициент). */
export const FALLBACK_USD_RATES: Record<CalculatorCurrencyCode, number> = {
  USD: 1,
  EUR: 1.08,
  KRW: 0.00073,
  CNY: 0.14,
};

export const FALLBACK_EUR_USD_RATE = FALLBACK_USD_RATES.EUR;

export const FALLBACK_BYN_USD_RATE = 0.31;

export type ExchangeRatesSource = "live" | "fallback";

export type ExchangeRatesSnapshot = {
  date: string | null;
  usdRates: Record<CalculatorCurrencyCode, number>;
  eurUsdRate: number;
  bynUsdRate: number;
  source: ExchangeRatesSource;
};

const EXCHANGE_RATES_API_URL = "https://open.er-api.com/v6/latest/USD";

type OpenErApiResponse = {
  result: string;
  base_code: string;
  time_last_update_utc?: string;
  rates?: Record<string, number>;
};

const roundRate = (value: number, digits = 6) => Number.parseFloat(value.toFixed(digits));

const usdPerUnitFromApiRate = (currency: string, rates: Record<string, number>): number | null => {
  if (currency === "USD") return 1;
  const unitsPerUsd = rates[currency];
  if (!Number.isFinite(unitsPerUsd) || unitsPerUsd <= 0) return null;
  return roundRate(1 / unitsPerUsd);
};

export const createFallbackExchangeRates = (): ExchangeRatesSnapshot => ({
  date: null,
  usdRates: { ...FALLBACK_USD_RATES },
  eurUsdRate: FALLBACK_EUR_USD_RATE,
  bynUsdRate: FALLBACK_BYN_USD_RATE,
  source: "fallback",
});

export const parseOpenErApiResponse = (payload: OpenErApiResponse): ExchangeRatesSnapshot => {
  if (payload.result !== "success" || payload.base_code !== "USD" || !payload.rates) {
    throw new Error("Некорректный ответ сервиса курсов валют");
  }

  const usdRates = CALCULATOR_CURRENCIES.reduce(
    (acc, currency) => {
      const liveRate = usdPerUnitFromApiRate(currency, payload.rates!);
      acc[currency] = liveRate ?? FALLBACK_USD_RATES[currency];
      return acc;
    },
    {} as Record<CalculatorCurrencyCode, number>,
  );

  const eurUsdRate = usdPerUnitFromApiRate("EUR", payload.rates) ?? FALLBACK_EUR_USD_RATE;
  const bynUsdRate = usdPerUnitFromApiRate("BYN", payload.rates) ?? FALLBACK_BYN_USD_RATE;

  return {
    date: payload.time_last_update_utc ?? null,
    usdRates,
    eurUsdRate,
    bynUsdRate,
    source: "live",
  };
};

export const fetchExchangeRates = async (): Promise<ExchangeRatesSnapshot> => {
  const response = await fetch(EXCHANGE_RATES_API_URL);
  if (!response.ok) {
    throw new Error(`Сервис курсов недоступен (${response.status})`);
  }

  const payload = (await response.json()) as OpenErApiResponse;
  return parseOpenErApiResponse(payload);
};

export const formatUsdRate = (value: number) => value.toFixed(value < 0.01 ? 6 : 4);
