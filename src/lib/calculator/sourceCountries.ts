import type { CalculatorCurrency, CarCountry, ImportCountry } from "@/lib/cms/types";

export const COUNTRY_ID_TO_LABEL: Record<ImportCountry["id"], CarCountry> = {
  korea: "Корея",
  china: "Китай",
  usa: "США",
  europe: "Европа",
  uae: "ОАЭ",
};

export type CalculatorSourceCountry = {
  id: ImportCountry["id"];
  label: CarCountry;
  defaultCurrency: CalculatorCurrency;
  sortOrder: number;
};

export const getCalculatorSourceCountries = (countries: ImportCountry[]): CalculatorSourceCountry[] =>
  countries
    .filter((country) => country.calculatorEnabled !== false)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((country) => ({
      id: country.id,
      label: COUNTRY_ID_TO_LABEL[country.id],
      defaultCurrency: country.calculatorDefaultCurrency ?? "USD",
      sortOrder: country.sortOrder,
    }));

export const findCalculatorSourceByLabel = (countries: ImportCountry[], label: string) =>
  getCalculatorSourceCountries(countries).find((item) => item.label === label);
