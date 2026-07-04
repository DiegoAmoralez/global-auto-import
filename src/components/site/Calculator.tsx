import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { CheckCircle2, ChevronDown, Sparkles } from "lucide-react";
import { AnimatedLink } from "@/components/site/AnimatedLink";
import { LeadContactFormFields } from "@/components/site/LeadContactFormFields";
import { useCms } from "@/lib/cms/useCms";
import { useToast } from "@/hooks/use-toast";
import { LeadSubmitError, submitLead } from "@/lib/leads/submitLead";
import { findImportCountryByLabel, resolveCalculatorSettings, computeTransferCommissionUsd } from "@/lib/calculator/countrySettings";
import {
  calculateCustomsDuty,
  localPriceToEur,
  type CalculatorEngineType,
} from "@/lib/calculator/customsDuty";
import { calculateUtilFee, type UtilFeeBuyerType } from "@/lib/calculator/utilFee";
import { findCalculatorSourceByLabel, getCalculatorSourceCountries } from "@/lib/calculator/sourceCountries";
import { detectPhoneCountryId, formatFullPhone, isValidLocalPhone } from "@/lib/phoneCountries";
import { scrollToAnchorCentered } from "@/lib/scrollAnchor";
import { formatUsdRate, type CalculatorCurrencyCode } from "@/lib/currency/exchangeRates";
import { useExchangeRates } from "@/lib/currency/useExchangeRates";
import { formatMoneyInput, isPositiveMoneyInput, parseMoneyInput } from "@/lib/formatMoneyInput";

export const CalculatorSection = ({ className }: { className?: string }) => {
  const { content } = useCms();
  const { data: exchangeRates } = useExchangeRates();
  const [country, setCountry] = useState("");
  const [price, setPrice] = useState("");
  const [year, setYear] = useState("");
  const [engineVol, setEngineVol] = useState("");
  const [engineType, setEngineType] = useState("");
  const [body, setBody] = useState("");
  const [customs, setCustoms] = useState("");
  const [buyerType, setBuyerType] = useState<UtilFeeBuyerType | "">("individual");
  const [preferentialCustoms, setPreferentialCustoms] = useState(false);
  const [addons, setAddons] = useState<string[]>([]);

  const sourceCountries = useMemo(
    () => getCalculatorSourceCountries(content.countries),
    [content.countries],
  );

  const selectedImportCountry = useMemo(
    () => findImportCountryByLabel(content.countries, country),
    [content.countries, country],
  );

  const currency = useMemo(() => {
    const source = findCalculatorSourceByLabel(content.countries, country);
    return source?.defaultCurrency ?? "";
  }, [content.countries, country]);

  const calc = useMemo(() => {
    const fallbackCountry = content.countries.find((item) => item.id === sourceCountries[0]?.id);
    const activeCountry = selectedImportCountry ?? fallbackCountry;
    return resolveCalculatorSettings(activeCountry, content.calculator);
  }, [content.calculator, content.countries, selectedImportCountry, sourceCountries]);

  const usdRates = exchangeRates.usdRates;
  const eurUsdRate = exchangeRates.eurUsdRate;
  const bynUsdRate = exchangeRates.bynUsdRate;

  const customsDuty = useMemo(() => {
    if (customs !== "Да") {
      return {
        dutyUsd: 0,
        dutyEur: 0,
        warnings: [] as string[],
        incomplete: false,
      };
    }

    const parsedPrice = parseMoneyInput(price);
    const parsedYear = Number.parseInt(year, 10);
    const parsedEngineVol = Number.parseFloat(engineVol.replace(",", "."));

    return calculateCustomsDuty({
      engineType: (engineType || "") as CalculatorEngineType | "",
      manufactureYear: Number.isFinite(parsedYear) && parsedYear > 1980 ? parsedYear : null,
      engineVolumeLiters: Number.isFinite(parsedEngineVol) && parsedEngineVol > 0 ? parsedEngineVol : null,
      customsValueEur: localPriceToEur(
        Number.isFinite(parsedPrice) ? parsedPrice : 0,
        currency,
        usdRates,
        eurUsdRate,
      ),
      config: {
        eurUsdRate,
        electricVehicle: {
          percentRate: calc.electricPercentRate,
          minRatePerCm3: calc.electricMinRatePerCm3,
          warning: calc.electricWarning,
        },
        hybridWarning: calc.hybridWarning,
      },
    });
  }, [
    calc.electricMinRatePerCm3,
    calc.electricPercentRate,
    calc.electricWarning,
    eurUsdRate,
    calc.hybridWarning,
    currency,
    customs,
    engineType,
    engineVol,
    price,
    usdRates,
    year,
  ]);

  const customsWarnings = customsDuty.warnings;

  const utilFee = useMemo(() => {
    const parsedYear = Number.parseInt(year, 10);
    return calculateUtilFee({
      buyerType: buyerType || "",
      manufactureYear: Number.isFinite(parsedYear) && parsedYear > 1980 ? parsedYear : null,
      config: {
        individualUpTo3YearsByn: calc.utilFeeIndividualUpTo3YearsByn,
        individualOver3YearsByn: calc.utilFeeIndividualOver3YearsByn,
        legalEntityMessage: calc.utilFeeLegalEntityMessage,
        documentsWarning: calc.utilFeeDocumentsWarning,
        bynUsdRate,
      },
    });
  }, [
    buyerType,
    bynUsdRate,
    calc.utilFeeDocumentsWarning,
    calc.utilFeeIndividualOver3YearsByn,
    calc.utilFeeIndividualOver3YearsByn,
    calc.utilFeeLegalEntityMessage,
    year,
  ]);

  const utilFeeWarnings = utilFee.warnings;

  const activeAddons = useMemo(() => {
    if (!country) return [];
    return [...calc.addons].filter((item) => item.enabled).sort((a, b) => a.sortOrder - b.sortOrder);
  }, [calc.addons, country]);

  const [leadModalOpen, setLeadModalOpen] = useState(false);
  const [leadStep, setLeadStep] = useState<"form" | "success">("form");
  const [leadName, setLeadName] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [leadPhoneCountryId, setLeadPhoneCountryId] = useState(detectPhoneCountryId);
  const [leadPhoneLocal, setLeadPhoneLocal] = useState("");
  const [leadMessenger, setLeadMessenger] = useState("");
  const [leadSubmitting, setLeadSubmitting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (!country) {
      setAddons([]);
      return;
    }
    if (!sourceCountries.some((item) => item.label === country)) {
      setCountry("");
      setAddons([]);
    }
  }, [sourceCountries, country]);

  useEffect(() => {
    setAddons((prev) => prev.filter((id) => activeAddons.some((item) => item.id === id)));
  }, [activeAddons]);

  const handleCountryChange = (nextCountry: string) => {
    setCountry(nextCountry);
    setAddons([]);
  };

  const handlePriceChange = (value: string) => {
    setPrice(formatMoneyInput(value));
  };

  const pricePlaceholder = country ? "Укажите стоимость" : "Сначала выберите страну";
  const priceFieldLabel = currency ? `Стоимость авто за границей, ${currency}` : "Стоимость авто за границей";

  const selectedAddons = useMemo(
    () => activeAddons.filter((item) => addons.includes(item.id)),
    [activeAddons, addons],
  );

  const hasPriceInput = isPositiveMoneyInput(price);
  const formatUsd = (value: number) => (hasPriceInput ? `$${value.toLocaleString()}` : "—");

  const result = useMemo(() => {
    const usd = (parseMoneyInput(price) || 0) * (usdRates[currency as keyof typeof usdRates] || 1);
    const commission = computeTransferCommissionUsd(usd, calc.transferPercent, calc.transferFixedUsd);
    const delivery = calc.deliveryUsd;
    const preferentialApplied = customs === "Да" && buyerType === "individual" && preferentialCustoms;
    const mult = Math.min(Math.max(calc.preferentialCustomsMultiplier, 0), 1);
    const customsBase = customs === "Да" ? customsDuty.dutyUsd : 0;
    const customsFee = preferentialApplied ? Math.round(customsBase * mult) : customsBase;
    const utilFeeUsd = utilFee.feeUsd;
    const addonsTotal = selectedAddons.reduce((sum, item) => sum + item.priceUsd, 0);
    const total = Math.round(usd + commission + delivery + customsFee + utilFeeUsd + addonsTotal);
    return {
      usd: Math.round(usd),
      commission,
      delivery,
      customsFee,
      preferentialApplied,
      utilFeeUsd,
      addonsTotal,
      total,
    };
  }, [
    price,
    currency,
    customs,
    buyerType,
    preferentialCustoms,
    addons,
    selectedAddons,
    calc.deliveryUsd,
    calc.transferFixedUsd,
    calc.transferPercent,
    calc.preferentialCustomsMultiplier,
    customsDuty.dutyUsd,
    utilFee.feeUsd,
    usdRates,
  ]);

  const toggleAddon = (id: string) =>
    setAddons((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const handleOpenLeadModal = () => {
    setLeadStep("form");
    setLeadModalOpen(true);
  };

  const handleLeadModalOpenChange = (open: boolean) => {
    setLeadModalOpen(open);
    if (!open) {
      window.setTimeout(() => {
        setLeadStep("form");
        setLeadName("");
        setLeadEmail("");
        setLeadPhoneCountryId(detectPhoneCountryId());
        setLeadPhoneLocal("");
        setLeadMessenger("");
      }, 220);
    }
  };

  const handleLeadSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = leadName.trim();
    const email = leadEmail.trim();
    if (!name || !email || !isValidLocalPhone(leadPhoneLocal)) return;

    setLeadSubmitting(true);
    try {
      const leadContext: Record<string, string | number> = {
        "Страна покупки": country || "—",
        "Стоимость авто за границей": price.trim() ? `${price} ${currency}` : "—",
        "Год выпуска автомобиля": year.trim() || "—",
        "Объём двигателя, л": engineType === "Электро" ? "—" : engineVol.trim() || "—",
        "Тип двигателя": engineType || "—",
        "Тип кузова": body || "—",
        "Оформление": buyerType === "individual" ? "Физлицо (личное пользование)" : buyerType === "legal" ? "Юрлицо или ИП" : "—",
        "Таможня автомобиля": customs || "—",
        "Льготная растаможка": result.preferentialApplied ? "Да" : "Нет",
        "Цена авто (USD)": hasPriceInput ? result.usd : "—",
        "Комиссия за перевод (USD)": hasPriceInput ? result.commission : "—",
        "Доставка (USD)": hasPriceInput ? result.delivery : "—",
        "Таможня (EUR)": customs === "Да" && hasPriceInput ? customsDuty.dutyEur : "—",
        "Таможня (USD)": hasPriceInput ? result.customsFee : "—",
        "Утилизационный сбор (BYN)": utilFee.onRequest ? "По запросу" : utilFee.feeByn > 0 ? utilFee.feeByn : "—",
        "Утилизационный сбор (USD)": utilFee.onRequest ? "По запросу" : hasPriceInput && utilFee.feeUsd > 0 ? result.utilFeeUsd : "—",
        "Итого под ключ (USD)": hasPriceInput ? result.total : "—",
      };

      selectedAddons.forEach((item) => {
        leadContext[`${item.label} (USD)`] = item.priceUsd;
      });

      await submitLead({
        source: "calculator",
        contact: {
          name,
          email,
          phone: formatFullPhone(leadPhoneCountryId, leadPhoneLocal),
          messenger: leadMessenger.trim() || undefined,
        },
        context: leadContext,
      });
      setLeadStep("success");
    } catch (error: unknown) {
      toast({
        title: "Заявка не отправлена",
        description: error instanceof LeadSubmitError ? error.message : "Попробуйте ещё раз или напишите в мессенджер.",
        variant: "destructive",
      });
    } finally {
      setLeadSubmitting(false);
    }
  };

  const handleScrollToContacts = () => {
    if (!scrollToAnchorCentered("#contacts", "smooth")) return;
    window.history.pushState(null, "", "/#contacts");
  };

  const customsRowLabel = result.preferentialApplied
    ? "Таможенные платежи (льготный режим)"
    : "Таможенные платежи";

  const utilFeeRowValue = utilFee.onRequest
    ? "По запросу"
    : utilFee.incomplete || !hasPriceInput
      ? "—"
      : formatUsd(result.utilFeeUsd);

  const hasValidYear =
    year.trim().length > 0 &&
    Number.isFinite(Number.parseInt(year, 10)) &&
    Number.parseInt(year, 10) > 1980;

  const exchangeRateSummary = useMemo(() => {
    if (!currency || currency === "USD") return "";
    const rate = usdRates[currency as CalculatorCurrencyCode];
    if (!rate) return "";
    return `1 ${currency} = ${formatUsdRate(rate)} USD`;
  }, [currency, usdRates]);

  const breakdownRows = useMemo(() => {
    const baseRows = [
      { key: "car-price", label: "Цена авто", value: formatUsd(result.usd) },
      { key: "commission", label: "Комиссия за перевод", value: formatUsd(result.commission) },
      { key: "delivery", label: "Доставка в РБ", value: formatUsd(result.delivery) },
      ...(customs === "Да"
        ? [{ key: "customs", label: customsRowLabel, value: formatUsd(result.customsFee) }]
        : []),
      { key: "util-fee", label: "Утилизационный сбор", value: utilFeeRowValue },
    ];

    const addonRows = selectedAddons.map((item) => ({
      key: item.id,
      label: item.label,
      value: formatUsd(item.priceUsd),
    }));

    return [...baseRows, ...addonRows];
  }, [
    customs,
    selectedAddons,
    customsRowLabel,
    hasPriceInput,
    result.commission,
    result.customsFee,
    result.delivery,
    result.usd,
    result.utilFeeUsd,
    utilFeeRowValue,
  ]);

  return (
    <>
    <section id="calculator" className={cn("relative overflow-hidden bg-background py-8 lg:py-16", className)}>
      <div className="absolute -top-40 -right-40 h-[500px] w-[500px] bg-radial-gold opacity-50" />
      <div className="container relative">
        <div className="mb-5 max-w-3xl lg:mb-8">
          <div className="mb-2 text-xs uppercase tracking-[0.3em] text-accent lg:mb-4">Калькулятор</div>
          <h1 className="text-balance text-2xl font-bold sm:text-3xl lg:text-5xl">Калькулятор стоимости авто под ключ</h1>
          <p className="mt-2 text-sm text-muted-foreground lg:mt-4 lg:text-lg">
            Укажите параметры авто — получите ориентир по цене «под ключ» и понятную разбивку расходов. Точную сумму
            менеджер подтвердит после проверки лота.
          </p>
        </div>

        <div className="grid min-w-0 items-start gap-6 lg:grid-cols-5">
          <div className="min-w-0 rounded-3xl border border-border bg-card p-6 shadow-card lg:col-span-3 lg:p-8">
            <div className="grid min-w-0 gap-5 sm:grid-cols-2">
              <Field label="Страна покупки">
                <NativeFieldSelect
                  value={country}
                  onValueChange={handleCountryChange}
                  placeholder="Выберите страну"
                  disabled={!sourceCountries.length}
                >
                  {sourceCountries.map((item) => (
                    <option key={item.id} value={item.label}>
                      {item.label}
                    </option>
                  ))}
                </NativeFieldSelect>
              </Field>
              <Field label={priceFieldLabel}>
                <Input
                  type="text"
                  inputMode="numeric"
                  value={price}
                  onChange={(e) => handlePriceChange(e.target.value)}
                  placeholder={pricePlaceholder}
                  disabled={!country}
                  autoComplete="off"
                  spellCheck={false}
                />
              </Field>
              <Field label="Год выпуска автомобиля">
                <Input type="number" value={year} onChange={(e) => setYear(e.target.value)} placeholder="2022" />
              </Field>
              <Field label="Тип двигателя">
                <NativeFieldSelect value={engineType} onValueChange={setEngineType} placeholder="Выберите тип">
                  {["Бензин", "Дизель", "Гибрид", "Электро"].map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </NativeFieldSelect>
              </Field>
              <Field label="Объем двигателя, л">
                <Input
                  value={engineVol}
                  onChange={(e) => setEngineVol(e.target.value)}
                  disabled={engineType === "Электро"}
                  placeholder={engineType === "Электро" ? "Не применимо" : "Укажите объем двигателя"}
                  className={engineType === "Электро" ? "opacity-60" : undefined}
                />
              </Field>
              <Field label="Тип кузова">
                <NativeFieldSelect value={body} onValueChange={setBody} placeholder="Выберите кузов">
                  {["Седан", "Кроссовер", "Внедорожник", "Хэтчбек", "Минивэн"].map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </NativeFieldSelect>
              </Field>
              <Field label="Оформление">
                <NativeFieldSelect
                  value={buyerType}
                  onValueChange={(v) => {
                    setBuyerType(v as UtilFeeBuyerType);
                    if (v === "legal") setPreferentialCustoms(false);
                  }}
                >
                  <option value="individual">Физлицо (личное пользование)</option>
                  <option value="legal">Юрлицо или ИП</option>
                </NativeFieldSelect>
              </Field>
              <Field label="Таможня автомобиля">
                <NativeFieldSelect
                  value={customs}
                  onValueChange={(v) => {
                    setCustoms(v);
                    if (v === "Нет") setPreferentialCustoms(false);
                  }}
                  placeholder="Выберите вариант"
                >
                  {["Да", "Нет"].map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </NativeFieldSelect>
              </Field>
              {customs === "Да" && buyerType === "individual" && (
                <div className="flex items-start gap-3 rounded-2xl border border-border bg-secondary/30 p-4 sm:col-span-2">
                  <Checkbox
                    id="preferential-customs"
                    checked={preferentialCustoms}
                    onCheckedChange={(v) => setPreferentialCustoms(v === true)}
                    className="mt-0.5"
                  />
                  <label htmlFor="preferential-customs" className="cursor-pointer text-sm font-medium leading-snug">
                    {calc.preferentialCustomsLabel}
                  </label>
                </div>
              )}
              {customsWarnings.length > 0 && (
                <div className="space-y-2 sm:col-span-2">
                  {customsWarnings.map((warning) => (
                    <p key={warning} className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-amber-900">
                      {warning}
                    </p>
                  ))}
                </div>
              )}
              {customs === "Да" && customsDuty.incomplete && (
                <p className="text-xs leading-relaxed text-muted-foreground sm:col-span-2">
                  Для расчёта таможни укажите год выпуска, тип двигателя и объём (для ДВС и гибридов).
                </p>
              )}
              {utilFeeWarnings.length > 0 && (
                <div className="space-y-2 sm:col-span-2">
                  {utilFeeWarnings.map((warning) => (
                    <p
                      key={warning}
                      className="rounded-2xl border border-sky-500/25 bg-sky-500/10 px-4 py-3 text-xs leading-relaxed text-sky-950"
                    >
                      {warning}
                    </p>
                  ))}
                </div>
              )}
            </div>

            {country ? (
              <div className="mt-7">
                <Label className="mb-3 block text-sm font-semibold">Дополнительные услуги</Label>
                {activeAddons.length ? (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {activeAddons.map((item) => (
                      <label
                        key={item.id}
                        className="flex cursor-pointer items-center gap-3 rounded-xl border border-border p-3 transition-colors hover:border-accent/50"
                      >
                        <Checkbox checked={addons.includes(item.id)} onCheckedChange={() => toggleAddon(item.id)} />
                        <span className="flex-1 text-sm">{item.label}</span>
                        <span className="text-xs text-muted-foreground">+${item.priceUsd.toLocaleString()}</span>
                      </label>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">Дополнительные услуги не настроены в CMS.</p>
                )}
              </div>
            ) : null}
          </div>

          <div className="relative isolate min-w-0 overflow-hidden rounded-3xl bg-surface-dark p-8 text-on-dark shadow-elevated lg:col-span-2 lg:self-start">
            <div className="absolute -top-20 -right-20 h-64 w-64 bg-radial-gold" />
            <div className="relative">
              <div className="mb-3 flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-accent">
                <Sparkles className="h-4 w-4" /> Предварительный расчет
              </div>
              <div className="grid auto-rows-min grid-cols-1 gap-y-2 sm:auto-rows-[3rem] sm:grid-cols-[minmax(0,1fr)_9.5rem] sm:gap-x-4 sm:gap-y-0 [contain:layout]">
                {breakdownRows.map((row) => (
                  <Row key={row.key} label={row.label} value={row.value} />
                ))}
              </div>

              <div className="mt-5 border-t border-white/10 pt-5">
                <div className="text-sm text-on-dark/60">Итоговая стоимость</div>
                <div className="mt-1 flex h-16 items-center text-4xl font-bold tabular-nums text-accent lg:text-5xl">
                  {formatUsd(result.total)}
                </div>
              </div>

              <p
                className={cn(
                  "mt-4 min-h-[2.5rem] text-xs leading-relaxed text-on-dark/50 transition-opacity duration-200",
                  hasPriceInput && "opacity-0",
                )}
              >
                Укажите стоимость авто за границей — покажем ориентир по сумме «под ключ».
              </p>

              <p className="mt-5 text-xs leading-relaxed text-on-dark/50">
                Расчет является предварительным. Точная стоимость зависит от конкретного автомобиля, курса валют,
                логистики и требований по оформлению.
                {exchangeRateSummary ? (
                  <>
                    {" "}
                    Курс валют: {exchangeRateSummary}.
                  </>
                ) : null}
              </p>

              <div className="mt-6 flex flex-col gap-3">
                <Button
                  type="button"
                  onClick={handleOpenLeadModal}
                  variant="hero"
                  size="lg"
                  className="h-auto min-h-14 w-full rounded-2xl px-12 py-3.5 text-base font-semibold sm:px-16 lg:px-20"
                >
                  Отправить расчет менеджеру
                </Button>
                <Button asChild variant="darkOutline" size="lg" className="h-auto min-h-14 w-full rounded-2xl px-12 py-3.5 sm:px-16 lg:px-20">
                  <AnimatedLink
                    to="/#contacts"
                    className="w-full justify-center text-center text-base font-semibold"
                    onClick={(event) => {
                      event.preventDefault();
                      handleScrollToContacts();
                    }}
                  >
                    Получить точное предложение
                  </AnimatedLink>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <Dialog open={leadModalOpen} onOpenChange={handleLeadModalOpenChange}>
      <DialogContent className="gap-0 overflow-hidden rounded-3xl border-border p-0 shadow-card sm:max-w-md">
        {leadStep === "form" ? (
          <>
            <DialogHeader className="space-y-2 border-b border-border bg-secondary/30 px-6 py-5 text-left">
              <DialogTitle className="text-xl font-bold tracking-tight">
                Отправить расчет менеджеру
              </DialogTitle>
              <DialogDescription className="text-left text-muted-foreground">
                Оставьте свои контакты — менеджер свяжется с вами в ближайшее время.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleLeadSubmit} className="space-y-4 px-6 py-5">
              <LeadContactFormFields
                name={leadName}
                email={leadEmail}
                phoneCountryId={leadPhoneCountryId}
                phoneLocal={leadPhoneLocal}
                messenger={leadMessenger}
                onNameChange={setLeadName}
                onEmailChange={setLeadEmail}
                onPhoneCountryChange={setLeadPhoneCountryId}
                onPhoneLocalChange={setLeadPhoneLocal}
                onMessengerChange={setLeadMessenger}
              />
              <DialogFooter className="gap-2 pt-2 sm:gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  className="rounded-full transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
                  onClick={() => handleLeadModalOpenChange(false)}
                >
                  Отмена
                </Button>
                <Button
                  type="submit"
                  variant="hero"
                  disabled={leadSubmitting}
                  className="rounded-full transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
                >
                  {leadSubmitting ? "Отправка…" : "Отправить"}
                </Button>
              </DialogFooter>
            </form>
          </>
        ) : (
          <div className="px-6 py-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-accent/15 text-accent">
              <CheckCircle2 className="h-8 w-8" aria-hidden />
            </div>
            <DialogHeader className="space-y-2 text-center sm:text-center">
              <DialogTitle className="text-xl font-bold tracking-tight">
                Спасибо!
              </DialogTitle>
              <DialogDescription className="text-base text-muted-foreground">
                Менеджер свяжется с вами в ближайшее время и уточнит детали по расчету.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="mt-6 justify-center sm:justify-center">
              <Button
                type="button"
                variant="hero"
                className="rounded-full px-8 transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
                onClick={() => handleLeadModalOpenChange(false)}
              >
                Понятно
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
    </>
  );
};

const selectTriggerClass =
  "h-11 w-full min-w-0 shrink-0 appearance-none rounded-md border border-input bg-background px-3 pr-10 text-sm outline-none transition-[border-color,box-shadow] duration-200 ease-out focus:border-accent focus:ring-2 focus:ring-ring focus:ring-offset-0";

const NativeFieldSelect = ({
  value,
  onValueChange,
  placeholder,
  disabled,
  children,
}: {
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  children: ReactNode;
}) => (
  <div className="relative">
    <select
      value={value}
      disabled={disabled}
      onChange={(e) => onValueChange(e.target.value)}
      className={selectTriggerClass}
    >
      {placeholder ? (
        <option value="" disabled hidden={Boolean(value)}>
          {placeholder}
        </option>
      ) : null}
      {children}
    </select>
    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 opacity-50" aria-hidden />
  </div>
);

const Field = ({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) => (
  <div className="space-y-2">
    <Label className="text-sm font-medium">{label}</Label>
    {children}
    {hint ? <p className="text-xs leading-relaxed text-muted-foreground">{hint}</p> : null}
  </div>
);

const Row = ({ label, value }: { label: string; value: string }) => (
  <>
    <span className="line-clamp-2 flex items-center py-0.5 text-sm leading-snug text-on-dark/70 sm:py-1">{label}</span>
    <span className="flex items-center justify-start py-0.5 text-base font-semibold tabular-nums text-on-dark sm:justify-end sm:py-1 sm:text-sm">{value}</span>
  </>
);
