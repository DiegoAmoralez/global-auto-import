const stripMoneyInput = (value: string) => value.replace(/\s/g, "").replace(",", ".");

/** Целое число из строки поля с разделителями (пробелы, запятая как десятичный разделитель). */
export const parseMoneyInput = (value: string): number => {
  const normalized = stripMoneyInput(value.trim());
  if (!normalized) return Number.NaN;
  const parsed = Number.parseFloat(normalized);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
};

/** Форматирует ввод суммы: только цифры, группы по 3 через пробел. */
export const formatMoneyInput = (value: string): string => {
  const digits = value.replace(/\D/g, "");
  if (!digits) return "";
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
};

export const isPositiveMoneyInput = (value: string) => {
  const parsed = parseMoneyInput(value);
  return Number.isFinite(parsed) && parsed > 0;
};
