import type { CalculatorDestinationOption } from "@/lib/cms/types";
import { detectUserRegionCountryId } from "@/lib/phoneCountries";

/** Страна доставки по умолчанию: регион пользователя или Беларусь. */
export const detectCalculatorDestinationId = (destinations: CalculatorDestinationOption[]): string => {
  if (!destinations.length) return "";

  const regionCountryId = detectUserRegionCountryId();
  if (regionCountryId) {
    const regionMatch = destinations.find((item) => item.id === regionCountryId);
    if (regionMatch) return regionMatch.id;
  }

  const belarus =
    destinations.find((item) => item.id === "by") ??
    destinations.find((item) => item.label.toLowerCase().includes("беларус"));
  if (belarus) return belarus.id;

  return [...destinations].sort((a, b) => a.sortOrder - b.sortOrder)[0]?.id ?? "";
};
