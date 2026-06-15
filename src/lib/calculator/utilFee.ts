export type UtilFeeBuyerType = "individual" | "legal";

export type UtilFeeAgeGroup = "upTo3Years" | "over3Years";

export type UtilFeeConfig = {
  /** Физлицо, M1, до 3 лет включительно */
  individualUpTo3YearsByn: number;
  /** Физлицо, M1, более 3 лет */
  individualOver3YearsByn: number;
  legalEntityMessage: string;
  documentsWarning: string;
  /** 1 BYN = X USD */
  bynUsdRate: number;
};

export type UtilFeeInput = {
  buyerType: UtilFeeBuyerType | "";
  manufactureYear: number | null;
  referenceYear?: number;
  config?: Partial<UtilFeeConfig>;
};

export type UtilFeeResult = {
  feeByn: number;
  feeUsd: number;
  ageGroup: UtilFeeAgeGroup | null;
  warnings: string[];
  incomplete: boolean;
  onRequest: boolean;
  displayValue: string;
  method: "individual" | "legal" | "none";
};

export const DEFAULT_UTIL_FEE_CONFIG: UtilFeeConfig = {
  individualUpTo3YearsByn: 624.92,
  individualOver3YearsByn: 1282.02,
  legalEntityMessage:
    "Для юрлиц/ИП утилизационный сбор зависит от категории ТС и характеристик. Требуется индивидуальный расчет.",
  documentsWarning:
    "Если документы не содержат точных сведений о виде ТС, мощности, категории или дате выпуска, расчет может производиться по максимальной ставке.",
  bynUsdRate: 0.31,
};

const resolveConfig = (partial?: Partial<UtilFeeConfig>): UtilFeeConfig => ({
  ...DEFAULT_UTIL_FEE_CONFIG,
  ...partial,
});

/** Возраст для утилизсбора РБ: до 3 лет включительно / более 3 лет */
export const getUtilFeeAgeGroup = (manufactureYear: number, referenceYear = new Date().getFullYear()): UtilFeeAgeGroup => {
  const ageYears = referenceYear - manufactureYear;
  return ageYears <= 3 ? "upTo3Years" : "over3Years";
};

const bynToUsd = (byn: number, rate: number) => Math.round(byn * rate);

export const calculateUtilFee = (input: UtilFeeInput): UtilFeeResult => {
  const config = resolveConfig(input.config);
  const warnings: string[] = [];

  if (!input.buyerType) {
    return {
      feeByn: 0,
      feeUsd: 0,
      ageGroup: null,
      warnings,
      incomplete: true,
      onRequest: false,
      displayValue: "—",
      method: "none",
    };
  }

  if (input.buyerType === "legal") {
    warnings.push(config.legalEntityMessage);
    if (input.manufactureYear) {
      warnings.push(config.documentsWarning);
    }
    return {
      feeByn: 0,
      feeUsd: 0,
      ageGroup: input.manufactureYear ? getUtilFeeAgeGroup(input.manufactureYear, input.referenceYear) : null,
      warnings,
      incomplete: false,
      onRequest: true,
      displayValue: "По запросу",
      method: "legal",
    };
  }

  if (!input.manufactureYear) {
    return {
      feeByn: 0,
      feeUsd: 0,
      ageGroup: null,
      warnings,
      incomplete: true,
      onRequest: false,
      displayValue: "—",
      method: "none",
    };
  }

  warnings.push(config.documentsWarning);

  const ageGroup = getUtilFeeAgeGroup(input.manufactureYear, input.referenceYear);
  const feeByn =
    ageGroup === "upTo3Years" ? config.individualUpTo3YearsByn : config.individualOver3YearsByn;
  const feeUsd = bynToUsd(feeByn, config.bynUsdRate);

  return {
    feeByn,
    feeUsd,
    ageGroup,
    warnings,
    incomplete: false,
    onRequest: false,
    displayValue: `$${feeUsd.toLocaleString()}`,
    method: "individual",
  };
};
