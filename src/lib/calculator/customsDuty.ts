export type CustomsValueBracket = {
  /** Верхняя граница таможенной стоимости в EUR (включительно) */
  maxEur: number;
  percentRate: number;
  minRatePerCm3: number;
};

export type VolumeRateBracket = {
  /** Верхняя граница объёма двигателя в см³ (включительно) */
  maxCm3: number;
  ratePerCm3: number;
};

export type ElectricVehicleDutyConfig = {
  /** Процент от таможенной стоимости (для отдельной ветки электромобилей) */
  percentRate: number;
  /** Минимум EUR за см³ (0 — без минимума по объёму) */
  minRatePerCm3: number;
  warning: string;
};

export type CustomsDutyConfig = {
  under3Years: CustomsValueBracket[];
  age3to5Years: VolumeRateBracket[];
  over5Years: VolumeRateBracket[];
  electricVehicle: ElectricVehicleDutyConfig;
  hybridWarning: string;
  /** 1 EUR = X USD для конвертации пошлины в USD */
  eurUsdRate: number;
};

export type CarAgeGroup = "under3" | "3to5" | "over5";

export type CalculatorEngineType = "Бензин" | "Дизель" | "Гибрид" | "Электро";

export type CustomsDutyInput = {
  engineType: CalculatorEngineType | "";
  manufactureYear: number | null;
  engineVolumeLiters: number | null;
  customsValueEur: number;
  referenceYear?: number;
  config?: Partial<CustomsDutyConfig>;
};

export type CustomsDutyResult = {
  dutyEur: number;
  dutyUsd: number;
  ageGroup: CarAgeGroup | null;
  engineVolumeCm3: number | null;
  warnings: string[];
  incomplete: boolean;
  method: "electric" | "under3" | "volume" | "none";
};

export const DEFAULT_CUSTOMS_DUTY_CONFIG: CustomsDutyConfig = {
  under3Years: [
    { maxEur: 8_500, percentRate: 0.54, minRatePerCm3: 2.5 },
    { maxEur: 16_700, percentRate: 0.48, minRatePerCm3: 3.5 },
    { maxEur: 42_300, percentRate: 0.48, minRatePerCm3: 5.5 },
    { maxEur: 84_500, percentRate: 0.48, minRatePerCm3: 7.5 },
    { maxEur: 169_000, percentRate: 0.48, minRatePerCm3: 15 },
    { maxEur: Number.POSITIVE_INFINITY, percentRate: 0.48, minRatePerCm3: 20 },
  ],
  age3to5Years: [
    { maxCm3: 1_000, ratePerCm3: 1.5 },
    { maxCm3: 1_500, ratePerCm3: 1.7 },
    { maxCm3: 1_800, ratePerCm3: 2.5 },
    { maxCm3: 2_300, ratePerCm3: 2.7 },
    { maxCm3: 3_000, ratePerCm3: 3.0 },
    { maxCm3: Number.POSITIVE_INFINITY, ratePerCm3: 3.6 },
  ],
  over5Years: [
    { maxCm3: 1_000, ratePerCm3: 3.0 },
    { maxCm3: 1_500, ratePerCm3: 3.2 },
    { maxCm3: 1_800, ratePerCm3: 3.5 },
    { maxCm3: 2_300, ratePerCm3: 4.8 },
    { maxCm3: 3_000, ratePerCm3: 5.0 },
    { maxCm3: Number.POSITIVE_INFINITY, ratePerCm3: 5.7 },
  ],
  electricVehicle: {
    percentRate: 0,
    minRatePerCm3: 0,
    warning:
      "Льготы, квоты и нулевые ставки для электромобилей могут меняться. Подтвердите актуальные условия на дату оформления.",
  },
  hybridWarning:
    "Гибриды и plug-in hybrid могут оформляться не так, как чистые электромобили. Проверьте применимые ставки.",
  eurUsdRate: 1.08,
};

export const litersToCm3 = (liters: number): number => Math.round(liters * 1000);

export const getCarAgeGroup = (manufactureYear: number, referenceYear = new Date().getFullYear()): CarAgeGroup => {
  const age = referenceYear - manufactureYear;
  if (age < 3) return "under3";
  if (age <= 5) return "3to5";
  return "over5";
};

const resolveConfig = (partial?: Partial<CustomsDutyConfig>): CustomsDutyConfig => ({
  ...DEFAULT_CUSTOMS_DUTY_CONFIG,
  ...partial,
  electricVehicle: {
    ...DEFAULT_CUSTOMS_DUTY_CONFIG.electricVehicle,
    ...partial?.electricVehicle,
  },
});

const pickValueBracket = (valueEur: number, brackets: CustomsValueBracket[]): CustomsValueBracket => {
  const match = brackets.find((item) => valueEur <= item.maxEur);
  return match ?? brackets[brackets.length - 1];
};

const pickVolumeRate = (volumeCm3: number, brackets: VolumeRateBracket[]): number => {
  const match = brackets.find((item) => volumeCm3 <= item.maxCm3);
  return (match ?? brackets[brackets.length - 1]).ratePerCm3;
};

const calcUnder3DutyEur = (customsValueEur: number, engineVolumeCm3: number, brackets: CustomsValueBracket[]): number => {
  const bracket = pickValueBracket(customsValueEur, brackets);
  const percentPart = customsValueEur * bracket.percentRate;
  const volumePart = engineVolumeCm3 * bracket.minRatePerCm3;
  return Math.max(percentPart, volumePart);
};

const calcVolumeDutyEur = (engineVolumeCm3: number, brackets: VolumeRateBracket[]): number =>
  engineVolumeCm3 * pickVolumeRate(engineVolumeCm3, brackets);

export const calculateCustomsDuty = (input: CustomsDutyInput): CustomsDutyResult => {
  const config = resolveConfig(input.config);
  const warnings: string[] = [];
  const customsValueEur = Math.max(0, input.customsValueEur);

  if (!input.engineType) {
    return {
      dutyEur: 0,
      dutyUsd: 0,
      ageGroup: null,
      engineVolumeCm3: null,
      warnings,
      incomplete: true,
      method: "none",
    };
  }

  if (input.engineType === "Электро") {
    const percentPart = customsValueEur * config.electricVehicle.percentRate;
    const volumePart =
      input.engineVolumeLiters && input.engineVolumeLiters > 0
        ? litersToCm3(input.engineVolumeLiters) * config.electricVehicle.minRatePerCm3
        : 0;
    const dutyEur = Math.max(percentPart, volumePart);
    warnings.push(config.electricVehicle.warning);

    return {
      dutyEur: Math.round(dutyEur),
      dutyUsd: Math.round(dutyEur * config.eurUsdRate),
      ageGroup: input.manufactureYear ? getCarAgeGroup(input.manufactureYear, input.referenceYear) : null,
      engineVolumeCm3: input.engineVolumeLiters ? litersToCm3(input.engineVolumeLiters) : null,
      warnings,
      incomplete: false,
      method: "electric",
    };
  }

  if (input.engineType === "Гибрид") {
    warnings.push(config.hybridWarning);
  }

  if (!input.manufactureYear || !input.engineVolumeLiters || input.engineVolumeLiters <= 0) {
    return {
      dutyEur: 0,
      dutyUsd: 0,
      ageGroup: input.manufactureYear ? getCarAgeGroup(input.manufactureYear, input.referenceYear) : null,
      engineVolumeCm3: input.engineVolumeLiters ? litersToCm3(input.engineVolumeLiters) : null,
      warnings,
      incomplete: true,
      method: "none",
    };
  }

  const engineVolumeCm3 = litersToCm3(input.engineVolumeLiters);
  const ageGroup = getCarAgeGroup(input.manufactureYear, input.referenceYear);

  let dutyEur = 0;
  let method: CustomsDutyResult["method"] = "none";

  if (ageGroup === "under3") {
    dutyEur = calcUnder3DutyEur(customsValueEur, engineVolumeCm3, config.under3Years);
    method = "under3";
  } else {
    const brackets = ageGroup === "3to5" ? config.age3to5Years : config.over5Years;
    dutyEur = calcVolumeDutyEur(engineVolumeCm3, brackets);
    method = "volume";
  }

  const roundedDutyEur = Math.round(dutyEur);

  return {
    dutyEur: roundedDutyEur,
    dutyUsd: Math.round(roundedDutyEur * config.eurUsdRate),
    ageGroup,
    engineVolumeCm3,
    warnings,
    incomplete: false,
    method,
  };
};

export const localPriceToEur = (price: number, currency: string, rates: Record<string, number>, eurUsdRate: number): number => {
  if (!Number.isFinite(price) || price <= 0) return 0;
  const usd = price * (rates[currency] ?? 1);
  return usd / eurUsdRate;
};
