import { describe, expect, it } from "vitest";
import {
  computeTransferCommissionUsd,
  createDefaultCalculatorCountrySettings,
  resolveCalculatorCountrySettings,
} from "@/lib/calculator/countrySettings";

describe("countrySettings", () => {
  it("computes transfer commission from percent and fixed fee", () => {
    expect(computeTransferCommissionUsd(10_000, 0.07, 400)).toBe(1_100);
    expect(computeTransferCommissionUsd(0, 0.07, 400)).toBe(400);
  });

  it("resolves per-country delivery and transfer defaults", () => {
    const defaults = createDefaultCalculatorCountrySettings();
    const resolved = resolveCalculatorCountrySettings(undefined, { deliveryUsd: 2200 });

    expect(resolved.transferPercent).toBe(defaults.transferPercent);
    expect(resolved.transferFixedUsd).toBe(defaults.transferFixedUsd);
    expect(resolved.deliveryUsd).toBe(2200);
    expect(resolved.addons.some((item) => item.id === "selection")).toBe(true);
  });
});
