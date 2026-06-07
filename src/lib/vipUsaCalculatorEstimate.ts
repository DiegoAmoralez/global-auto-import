/** Курс для отображения пересчёта BYN → USD в итоге (индикативно). */
export const VIP_BY_USD = 3.27;

/** Пересчёт USD → EUR для подписи к пошлине (индикативно). */
export const VIP_USD_EUR = 0.854;

export type VipTransportType = "sedan" | "suv" | "pickup" | "coupe";

export type VipCarAge = "lt1" | "y1_3" | "y3_5" | "y5p";

export type VipServicePackage = "1" | "2" | "3";

export type VipDeliveryCountry = "by" | "kz" | "other";

export type VipAuctionPort = {
  id: string;
  label: string;
  /** Порт отгрузки из США (подпись в расчёте). */
  usPort: string;
  /** Доставка в Клайпеду, USD. */
  klaipedaUsd: number;
};

export const VIP_AUCTION_PORTS: VipAuctionPort[] = [
  { id: "abilene_tx", label: "ABILENE — Texas", usPort: "Houston", klaipedaUsd: 1250 },
  { id: "dallas_tx", label: "DALLAS — Texas", usPort: "Houston", klaipedaUsd: 1180 },
  { id: "houston_tx", label: "HOUSTON — Texas", usPort: "Houston", klaipedaUsd: 1100 },
  { id: "los_angeles_ca", label: "LOS ANGELES — California", usPort: "Los Angeles", klaipedaUsd: 1650 },
  { id: "newark_nj", label: "NEWARK — New Jersey", usPort: "New York", klaipedaUsd: 1420 },
  { id: "miami_fl", label: "MIAMI — Florida", usPort: "Miami", klaipedaUsd: 1380 },
];

export type VipFlags = {
  insurance: boolean;
  klaipedaMinsk: boolean;
  hybrid: boolean;
  docsRedo: boolean;
  preferentialCustoms: boolean;
  ev: boolean;
  specialAccount: boolean;
};

export type VipAdditionalService = "none" | "inspection" | "extended";

export type VipEstimateInput = {
  carUsd: number;
  transportType: VipTransportType;
  carAge: VipCarAge;
  engineCc: number;
  auctionPortId: string;
  deliveryCountry: VipDeliveryCountry;
  servicePackage: VipServicePackage;
  additionalService: VipAdditionalService;
  flags: VipFlags;
};

export type VipEstimate = {
  carUsd: number;
  auctionFeeUsd: number;
  transportToPortUsd: number;
  klaipedaUsd: number;
  usPortLabel: string;
  ourServicesByn: number;
  ourServicesNote: string;
  customsDutyUsd: number;
  customsDutyEur: number;
  customsFeeByn: number;
  recyclingFeeByn: number;
  warehouseByn: number;
  insuranceUsd: number;
  klaipedaMinskUsd: number;
  docsRedoUsd: number;
  /** Сумма всех позиций в USD (BYN переведены по VIP_BY_USD). */
  totalUsd: number;
};

const transportToPortUsd: Record<VipTransportType, number> = {
  sedan: 550,
  coupe: 520,
  suv: 720,
  pickup: 890,
};

const servicePackageByn: Record<VipServicePackage, number> = {
  "1": 320,
  "2": 480,
  "3": 690,
};

const ageDutyDelta: Record<VipCarAge, number> = {
  lt1: -0.012,
  y1_3: 0.008,
  y3_5: 0.038,
  y5p: 0.095,
};

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export const computeVipUsaEstimate = (input: VipEstimateInput): VipEstimate => {
  const carUsd = clamp(Math.round(input.carUsd), 0, 250_000);
  const port = VIP_AUCTION_PORTS.find((p) => p.id === input.auctionPortId) ?? VIP_AUCTION_PORTS[0];
  const { flags } = input;

  let auctionFeeUsd = Math.round(650 + carUsd * 0.066);
  if (flags.specialAccount) auctionFeeUsd = Math.round(auctionFeeUsd * 1.08);

  const transportToPortUsdVal = transportToPortUsd[input.transportType];
  const klaipedaUsd = port.klaipedaUsd;

  let ourServicesByn = servicePackageByn[input.servicePackage];
  if (input.additionalService === "inspection") ourServicesByn += 80;
  if (input.additionalService === "extended") ourServicesByn += 150;
  if (input.deliveryCountry === "kz") ourServicesByn = Math.round(ourServicesByn * 1.12);
  if (input.deliveryCountry === "other") ourServicesByn = Math.round(ourServicesByn * 1.25);

  const insuranceUsd = flags.insurance ? 580 : 0;
  const klaipedaMinskUsd = flags.klaipedaMinsk ? 920 : 0;
  const docsRedoUsd = flags.docsRedo ? 220 : 0;

  const engineCc = clamp(input.engineCc, 600, 8000);
  const engineDelta = flags.ev ? 0 : clamp((engineCc - 2000) / 55_000, -0.04, 0.09);

  let dutyRate = 0.518 + ageDutyDelta[input.carAge] + engineDelta;
  if (flags.ev) dutyRate = 0.118;
  else if (flags.hybrid) dutyRate *= 0.92;
  if (flags.preferentialCustoms) dutyRate *= 0.72;
  dutyRate = clamp(dutyRate, 0.06, 0.82);

  const customsDutyUsd = Math.round(carUsd * dutyRate);
  const customsDutyEur = Math.round(customsDutyUsd * VIP_USD_EUR);

  const recyclingFeeByn = flags.ev ? 0 : flags.hybrid ? 420 : 545;
  const customsFeeByn = 120;
  const warehouseByn = 400;

  const bynToUsd = (byn: number) => Math.round(byn / VIP_BY_USD);

  const bynPartsUsd =
    bynToUsd(ourServicesByn) + bynToUsd(customsFeeByn) + bynToUsd(recyclingFeeByn) + bynToUsd(warehouseByn);

  const totalUsd =
    carUsd +
    auctionFeeUsd +
    transportToPortUsdVal +
    klaipedaUsd +
    insuranceUsd +
    klaipedaMinskUsd +
    docsRedoUsd +
    customsDutyUsd +
    bynPartsUsd;

  return {
    carUsd,
    auctionFeeUsd,
    transportToPortUsd: transportToPortUsdVal,
    klaipedaUsd,
    usPortLabel: port.usPort,
    ourServicesByn,
    ourServicesNote: "Вкл. НДС, подбор, торги и доставку до Минска",
    customsDutyUsd,
    customsDutyEur,
    customsFeeByn,
    recyclingFeeByn,
    warehouseByn,
    insuranceUsd,
    klaipedaMinskUsd,
    docsRedoUsd,
    totalUsd: Math.round(totalUsd),
  };
};
