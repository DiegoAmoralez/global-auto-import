import { describe, expect, it } from "vitest";
import {
  calculateUtilFee,
  DEFAULT_UTIL_FEE_CONFIG,
  getUtilFeeAgeGroup,
} from "./utilFee";

describe("getUtilFeeAgeGroup", () => {
  it("treats up to 3 years inclusive as upTo3Years", () => {
    expect(getUtilFeeAgeGroup(2023, 2026)).toBe("upTo3Years");
    expect(getUtilFeeAgeGroup(2026, 2026)).toBe("upTo3Years");
  });

  it("treats over 3 years as over3Years", () => {
    expect(getUtilFeeAgeGroup(2022, 2026)).toBe("over3Years");
  });
});

describe("calculateUtilFee", () => {
  it("calculates individual fee up to 3 years", () => {
    const result = calculateUtilFee({
      buyerType: "individual",
      manufactureYear: 2024,
      referenceYear: 2026,
    });

    expect(result.method).toBe("individual");
    expect(result.feeByn).toBe(624.92);
    expect(result.feeUsd).toBe(Math.round(624.92 * DEFAULT_UTIL_FEE_CONFIG.bynUsdRate));
    expect(result.warnings).toContain(DEFAULT_UTIL_FEE_CONFIG.documentsWarning);
  });

  it("calculates individual fee over 3 years", () => {
    const result = calculateUtilFee({
      buyerType: "individual",
      manufactureYear: 2019,
      referenceYear: 2026,
    });

    expect(result.feeByn).toBe(1282.02);
  });

  it("returns on-request mode for legal entities", () => {
    const result = calculateUtilFee({
      buyerType: "legal",
      manufactureYear: 2022,
      referenceYear: 2026,
    });

    expect(result.onRequest).toBe(true);
    expect(result.displayValue).toBe("По запросу");
    expect(result.feeUsd).toBe(0);
    expect(result.warnings).toContain(DEFAULT_UTIL_FEE_CONFIG.legalEntityMessage);
  });

  it("marks individual calculation incomplete without year", () => {
    const result = calculateUtilFee({
      buyerType: "individual",
      manufactureYear: null,
    });

    expect(result.incomplete).toBe(true);
    expect(result.feeByn).toBe(0);
    expect(result.warnings).not.toContain(DEFAULT_UTIL_FEE_CONFIG.documentsWarning);
  });
});
