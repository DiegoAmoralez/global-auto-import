import { describe, expect, it } from "vitest";
import {
  CALCULATOR_CURRENCIES,
  createFallbackExchangeRates,
  parseOpenErApiResponse,
} from "@/lib/currency/exchangeRates";

describe("exchangeRates", () => {
  it("converts API rates with USD base to USD-per-unit multipliers", () => {
    const snapshot = parseOpenErApiResponse({
      result: "success",
      base_code: "USD",
      time_last_update_utc: "Sun, 15 Jun 2025 00:00:01 +0000",
      rates: {
        USD: 1,
        EUR: 0.92,
        KRW: 1350,
        CNY: 7.2,
        BYN: 3.27,
      },
    });

    expect(snapshot.source).toBe("live");
    expect(snapshot.usdRates.USD).toBe(1);
    expect(snapshot.usdRates.EUR).toBeCloseTo(1 / 0.92, 5);
    expect(snapshot.usdRates.KRW).toBeCloseTo(1 / 1350, 5);
    expect(snapshot.usdRates.CNY).toBeCloseTo(1 / 7.2, 5);
    expect(snapshot.eurUsdRate).toBe(snapshot.usdRates.EUR);
    expect(snapshot.bynUsdRate).toBeCloseTo(1 / 3.27, 5);
  });

  it("falls back per currency when API omits a code", () => {
    const fallback = createFallbackExchangeRates();
    const snapshot = parseOpenErApiResponse({
      result: "success",
      base_code: "USD",
      rates: {
        USD: 1,
        EUR: 0.9,
      },
    });

    expect(snapshot.usdRates.EUR).toBeCloseTo(1 / 0.9, 5);
    expect(snapshot.usdRates.KRW).toBe(fallback.usdRates.KRW);
    expect(snapshot.usdRates.CNY).toBe(fallback.usdRates.CNY);
    expect(snapshot.bynUsdRate).toBe(fallback.bynUsdRate);
  });

  it("throws on invalid API payload", () => {
    expect(() =>
      parseOpenErApiResponse({
        result: "error",
        base_code: "USD",
      }),
    ).toThrow(/Некорректный ответ/);
  });

  it("provides fallback snapshot for all calculator currencies", () => {
    const snapshot = createFallbackExchangeRates();
    for (const currency of CALCULATOR_CURRENCIES) {
      expect(snapshot.usdRates[currency]).toBeGreaterThan(0);
    }
    expect(snapshot.source).toBe("fallback");
  });
});
