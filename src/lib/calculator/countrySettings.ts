import { DEFAULT_CUSTOMS_DUTY_CONFIG } from "@/lib/calculator/customsDuty";
import { DEFAULT_UTIL_FEE_CONFIG } from "@/lib/calculator/utilFee";
import type { CalculatorCountrySettings, CalculatorSettings, ImportCountry } from "@/lib/cms/types";

const DEFAULT_DELIVERY_USD = 1950;
const DEFAULT_TRANSFER_PERCENT = 0.07;
const DEFAULT_TRANSFER_FIXED_USD = 400;

const DEFAULT_ADDONS: CalculatorCountrySettings["addons"] = [
  { id: "selection", label: "Подбор автомобиля", priceUsd: 300, enabled: true, sortOrder: 1 },
  { id: "history", label: "Проверка истории", priceUsd: 80, enabled: true, sortOrder: 2 },
  { id: "video", label: "Фото/видео осмотр", priceUsd: 120, enabled: true, sortOrder: 3 },
  { id: "delivery", label: "Доставка до города клиента", priceUsd: 600, enabled: true, sortOrder: 4 },
  { id: "cert", label: "Сертификация", priceUsd: 450, enabled: true, sortOrder: 5 },
  { id: "insurance", label: "Страхование доставки", priceUsd: 250, enabled: true, sortOrder: 6 },
];

type LegacyCalculatorGlobal = Partial<CalculatorSettings> & {
  deliveryUsd?: number;
  destinations?: Array<{ id: string; label: string; deliveryUsd: number }>;
  customsRatePercent?: number;
  customsFixedUsd?: number;
  addons?: CalculatorCountrySettings["addons"];
  transferPercent?: number;
  transferFixedUsd?: number;
};

type LegacyCalculatorCountry = Partial<CalculatorCountrySettings> & LegacyCalculatorGlobal;

export const createDefaultCalculatorCountrySettings = (): CalculatorCountrySettings => ({
  transferPercent: DEFAULT_TRANSFER_PERCENT,
  transferFixedUsd: DEFAULT_TRANSFER_FIXED_USD,
  deliveryUsd: DEFAULT_DELIVERY_USD,
  addons: DEFAULT_ADDONS,
});

export const createDefaultCalculatorSettings = (): CalculatorSettings => ({
  preferentialCustomsLabel: "Льготная растаможка (−50% к сумме таможенных платежей)",
  preferentialCustomsMultiplier: 0.5,
  electricPercentRate: DEFAULT_CUSTOMS_DUTY_CONFIG.electricVehicle.percentRate,
  electricMinRatePerCm3: DEFAULT_CUSTOMS_DUTY_CONFIG.electricVehicle.minRatePerCm3,
  electricWarning: DEFAULT_CUSTOMS_DUTY_CONFIG.electricVehicle.warning,
  hybridWarning: DEFAULT_CUSTOMS_DUTY_CONFIG.hybridWarning,
  eurUsdRate: DEFAULT_CUSTOMS_DUTY_CONFIG.eurUsdRate,
  utilFeeIndividualUpTo3YearsByn: DEFAULT_UTIL_FEE_CONFIG.individualUpTo3YearsByn,
  utilFeeIndividualOver3YearsByn: DEFAULT_UTIL_FEE_CONFIG.individualOver3YearsByn,
  utilFeeLegalEntityMessage: DEFAULT_UTIL_FEE_CONFIG.legalEntityMessage,
  utilFeeDocumentsWarning: DEFAULT_UTIL_FEE_CONFIG.documentsWarning,
  bynUsdRate: DEFAULT_UTIL_FEE_CONFIG.bynUsdRate,
});

export const resolveLegacyDeliveryUsd = (legacyGlobal?: LegacyCalculatorGlobal | null): number => {
  if (typeof legacyGlobal?.deliveryUsd === "number" && legacyGlobal.deliveryUsd >= 0) {
    return legacyGlobal.deliveryUsd;
  }

  const destinations = legacyGlobal?.destinations;
  if (destinations?.length) {
    const belarus =
      destinations.find((item) => item.id === "by") ??
      destinations.find((item) => item.label.toLowerCase().includes("беларус"));
    return belarus?.deliveryUsd ?? destinations[0].deliveryUsd;
  }

  return DEFAULT_DELIVERY_USD;
};

export const computeTransferCommissionUsd = (
  carUsd: number,
  transferPercent: number,
  transferFixedUsd: number,
): number => Math.round(carUsd * transferPercent + transferFixedUsd);

const globalSettingsFromLegacy = (legacyGlobal?: LegacyCalculatorGlobal | null): CalculatorSettings => {
  const defaults = createDefaultCalculatorSettings();
  if (!legacyGlobal) return defaults;

  const {
    deliveryUsd: _deliveryUsd,
    destinations: _destinations,
    customsRatePercent: _customsRatePercent,
    customsFixedUsd: _customsFixedUsd,
    addons: _addons,
    transferPercent: _transferPercent,
    transferFixedUsd: _transferFixedUsd,
    ...globalPart
  } = {
    ...defaults,
    ...legacyGlobal,
  };

  return {
    ...defaults,
    ...globalPart,
    preferentialCustomsLabel: globalPart.preferentialCustomsLabel?.trim()
      ? globalPart.preferentialCustomsLabel
      : defaults.preferentialCustomsLabel,
    preferentialCustomsMultiplier:
      typeof globalPart.preferentialCustomsMultiplier === "number"
        ? globalPart.preferentialCustomsMultiplier
        : defaults.preferentialCustomsMultiplier,
    electricPercentRate:
      typeof globalPart.electricPercentRate === "number" ? globalPart.electricPercentRate : defaults.electricPercentRate,
    electricMinRatePerCm3:
      typeof globalPart.electricMinRatePerCm3 === "number"
        ? globalPart.electricMinRatePerCm3
        : defaults.electricMinRatePerCm3,
    electricWarning: globalPart.electricWarning?.trim() ? globalPart.electricWarning : defaults.electricWarning,
    hybridWarning: globalPart.hybridWarning?.trim() ? globalPart.hybridWarning : defaults.hybridWarning,
    eurUsdRate: typeof globalPart.eurUsdRate === "number" && globalPart.eurUsdRate > 0 ? globalPart.eurUsdRate : defaults.eurUsdRate,
    utilFeeIndividualUpTo3YearsByn:
      typeof globalPart.utilFeeIndividualUpTo3YearsByn === "number"
        ? globalPart.utilFeeIndividualUpTo3YearsByn
        : defaults.utilFeeIndividualUpTo3YearsByn,
    utilFeeIndividualOver3YearsByn:
      typeof globalPart.utilFeeIndividualOver3YearsByn === "number"
        ? globalPart.utilFeeIndividualOver3YearsByn
        : defaults.utilFeeIndividualOver3YearsByn,
    utilFeeLegalEntityMessage: globalPart.utilFeeLegalEntityMessage?.trim()
      ? globalPart.utilFeeLegalEntityMessage
      : defaults.utilFeeLegalEntityMessage,
    utilFeeDocumentsWarning: globalPart.utilFeeDocumentsWarning?.trim()
      ? globalPart.utilFeeDocumentsWarning
      : defaults.utilFeeDocumentsWarning,
    bynUsdRate:
      typeof globalPart.bynUsdRate === "number" && globalPart.bynUsdRate > 0 ? globalPart.bynUsdRate : defaults.bynUsdRate,
  };
};

const resolveCountryAddons = (
  savedAddons: CalculatorCountrySettings["addons"] | undefined,
  legacyGlobal?: LegacyCalculatorGlobal | null,
): CalculatorCountrySettings["addons"] => {
  if (savedAddons && savedAddons.length > 0) return savedAddons;
  if (legacyGlobal?.addons && legacyGlobal.addons.length > 0) return legacyGlobal.addons;
  return createDefaultCalculatorCountrySettings().addons;
};

export const resolveCalculatorCountrySettings = (
  country: ImportCountry | undefined,
  legacyGlobal?: LegacyCalculatorGlobal | null,
): CalculatorCountrySettings => {
  const defaults = createDefaultCalculatorCountrySettings();
  const legacyDeliveryUsd = resolveLegacyDeliveryUsd(legacyGlobal);

  if (!country?.calculatorSettings) {
    return {
      ...defaults,
      deliveryUsd: legacyDeliveryUsd,
    };
  }

  const saved = country.calculatorSettings as LegacyCalculatorCountry;
  const {
    deliveryUsd: savedDeliveryUsd,
    destinations: _destinations,
    customsRatePercent: _customsRatePercent,
    customsFixedUsd: _customsFixedUsd,
    preferentialCustomsLabel: _preferentialCustomsLabel,
    preferentialCustomsMultiplier: _preferentialCustomsMultiplier,
    electricPercentRate: _electricPercentRate,
    electricMinRatePerCm3: _electricMinRatePerCm3,
    electricWarning: _electricWarning,
    hybridWarning: _hybridWarning,
    eurUsdRate: _eurUsdRate,
    utilFeeIndividualUpTo3YearsByn: _utilFeeIndividualUpTo3YearsByn,
    utilFeeIndividualOver3YearsByn: _utilFeeIndividualOver3YearsByn,
    utilFeeLegalEntityMessage: _utilFeeLegalEntityMessage,
    utilFeeDocumentsWarning: _utilFeeDocumentsWarning,
    bynUsdRate: _bynUsdRate,
    addons: savedAddons,
    transferPercent: savedTransferPercent,
    transferFixedUsd: savedTransferFixedUsd,
  } = saved;

  return {
    transferPercent:
      typeof savedTransferPercent === "number" && savedTransferPercent >= 0
        ? savedTransferPercent
        : typeof legacyGlobal?.transferPercent === "number" && legacyGlobal.transferPercent >= 0
          ? legacyGlobal.transferPercent
          : defaults.transferPercent,
    transferFixedUsd:
      typeof savedTransferFixedUsd === "number" && savedTransferFixedUsd >= 0
        ? savedTransferFixedUsd
        : typeof legacyGlobal?.transferFixedUsd === "number" && legacyGlobal.transferFixedUsd >= 0
          ? legacyGlobal.transferFixedUsd
          : defaults.transferFixedUsd,
    deliveryUsd:
      typeof savedDeliveryUsd === "number" && savedDeliveryUsd >= 0 ? savedDeliveryUsd : legacyDeliveryUsd,
    addons: resolveCountryAddons(savedAddons, legacyGlobal),
  };
};

export type ResolvedCalculatorSettings = CalculatorCountrySettings & CalculatorSettings;

export const resolveGlobalCalculatorSettings = (legacyGlobal?: LegacyCalculatorGlobal | null): CalculatorSettings =>
  globalSettingsFromLegacy(legacyGlobal);

export const resolveCalculatorSettings = (
  country: ImportCountry | undefined,
  legacyGlobal?: LegacyCalculatorGlobal | null,
): ResolvedCalculatorSettings => ({
  ...resolveCalculatorCountrySettings(country, legacyGlobal),
  ...globalSettingsFromLegacy(legacyGlobal),
});

export const findImportCountryByLabel = (countries: ImportCountry[], label: string) => {
  const map: Record<string, ImportCountry["id"]> = {
    Корея: "korea",
    Китай: "china",
    США: "usa",
    Европа: "europe",
    ОАЭ: "uae",
  };
  const id = map[label.trim()];
  return id ? countries.find((country) => country.id === id) : undefined;
};
