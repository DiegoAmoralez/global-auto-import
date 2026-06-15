import { describe, expect, it } from "vitest";
import {
  calculateCustomsDuty,
  DEFAULT_CUSTOMS_DUTY_CONFIG,
  getCarAgeGroup,
  litersToCm3,
} from "./customsDuty";

describe("getCarAgeGroup", () => {
  it("classifies age groups for Belarus brackets", () => {
    expect(getCarAgeGroup(2024, 2026)).toBe("under3");
    expect(getCarAgeGroup(2023, 2026)).toBe("3to5");
    expect(getCarAgeGroup(2020, 2026)).toBe("over5");
  });
});

describe("calculateCustomsDuty", () => {
  it("uses max(percent, volume) for cars under 3 years", () => {
    const result = calculateCustomsDuty({
      engineType: "Бензин",
      manufactureYear: 2025,
      engineVolumeLiters: 2,
      customsValueEur: 10_000,
      referenceYear: 2026,
    });

    expect(result.method).toBe("under3");
    expect(result.engineVolumeCm3).toBe(2000);
    expect(result.dutyEur).toBe(Math.max(10_000 * 0.48, 2000 * 3.5));
  });

  it("calculates volume-only duty for 3-5 years", () => {
    const result = calculateCustomsDuty({
      engineType: "Дизель",
      manufactureYear: 2022,
      engineVolumeLiters: 2,
      customsValueEur: 15_000,
      referenceYear: 2026,
    });

    expect(result.ageGroup).toBe("3to5");
    expect(result.dutyEur).toBe(2000 * 2.7);
  });

  it("calculates volume-only duty for over 5 years", () => {
    const result = calculateCustomsDuty({
      engineType: "Бензин",
      manufactureYear: 2018,
      engineVolumeLiters: 1.6,
      customsValueEur: 8_000,
      referenceYear: 2026,
    });

    expect(result.ageGroup).toBe("over5");
    expect(result.dutyEur).toBe(1600 * 3.5);
  });

  it("handles electric vehicles separately with warning", () => {
    const result = calculateCustomsDuty({
      engineType: "Электро",
      manufactureYear: 2024,
      engineVolumeLiters: null,
      customsValueEur: 30_000,
      referenceYear: 2026,
    });

    expect(result.method).toBe("electric");
    expect(result.dutyEur).toBe(0);
    expect(result.warnings).toContain(DEFAULT_CUSTOMS_DUTY_CONFIG.electricVehicle.warning);
  });

  it("shows hybrid warning and uses ICE rules", () => {
    const result = calculateCustomsDuty({
      engineType: "Гибрид",
      manufactureYear: 2021,
      engineVolumeLiters: 2.5,
      customsValueEur: 20_000,
      referenceYear: 2026,
    });

    expect(result.warnings).toContain(DEFAULT_CUSTOMS_DUTY_CONFIG.hybridWarning);
    expect(result.dutyEur).toBe(2500 * 3.0);
  });

  it("marks ICE calculation incomplete without year or volume", () => {
    const result = calculateCustomsDuty({
      engineType: "Бензин",
      manufactureYear: null,
      engineVolumeLiters: 2,
      customsValueEur: 10_000,
    });

    expect(result.incomplete).toBe(true);
    expect(result.dutyEur).toBe(0);
  });
});

describe("litersToCm3", () => {
  it("converts liters to cubic centimeters", () => {
    expect(litersToCm3(2)).toBe(2000);
    expect(litersToCm3(1.5)).toBe(1500);
  });
});
