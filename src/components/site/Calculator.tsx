import { useEffect, useMemo, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
import { CheckCircle2, Sparkles } from "lucide-react";
import { AnimatedLink } from "@/components/site/AnimatedLink";
import { LeadContactFormFields } from "@/components/site/LeadContactFormFields";
import { useCms } from "@/lib/cms/useCms";
import { useToast } from "@/hooks/use-toast";
import { LeadSubmitError, submitLead } from "@/lib/leads/submitLead";
import { detectCalculatorDestinationId } from "@/lib/calculator/detectDestination";
import { findCalculatorSourceByLabel, getCalculatorSourceCountries } from "@/lib/calculator/sourceCountries";
import { detectPhoneCountryId, formatFullPhone, isValidLocalPhone } from "@/lib/phoneCountries";
import { scrollToAnchorCentered } from "@/lib/scrollAnchor";

const RATES: Record<string, number> = { USD: 1, EUR: 1.08, KRW: 0.00073, CNY: 0.14 };

export const CalculatorSection = ({ className }: { className?: string }) => {
  const { content } = useCms();
  const calc = content.calculator;

  const sourceCountries = useMemo(
    () => getCalculatorSourceCountries(content.countries),
    [content.countries],
  );

  const sortedDestinations = useMemo(
    () => [...calc.destinations].sort((a, b) => a.sortOrder - b.sortOrder),
    [calc.destinations],
  );

  const activeAddons = useMemo(
    () => [...calc.addons].filter((item) => item.enabled).sort((a, b) => a.sortOrder - b.sortOrder),
    [calc.addons],
  );

  const [destinationId, setDestinationId] = useState("");
  const [country, setCountry] = useState("");
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [year, setYear] = useState("");
  const [engineVol, setEngineVol] = useState("");
  const [engineType, setEngineType] = useState("");
  const [body, setBody] = useState("");
  const [customs, setCustoms] = useState("");
  const [preferentialCustoms, setPreferentialCustoms] = useState(false);
  const [addons, setAddons] = useState<string[]>([]);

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
    if (!sortedDestinations.length) return;
    setDestinationId((prev) =>
      prev && sortedDestinations.some((d) => d.id === prev) ? prev : detectCalculatorDestinationId(sortedDestinations),
    );
  }, [sortedDestinations]);

  useEffect(() => {
    if (!country) return;
    if (!sourceCountries.some((item) => item.label === country)) setCountry("");
  }, [sourceCountries, country]);

  useEffect(() => {
    setAddons((prev) => prev.filter((id) => activeAddons.some((item) => item.id === id)));
  }, [activeAddons]);

  const handleCountryChange = (nextCountry: string) => {
    setCountry(nextCountry);
    const source = findCalculatorSourceByLabel(content.countries, nextCountry);
    if (source) setCurrency(source.defaultCurrency);
  };

  const selectedDest = sortedDestinations.find((d) => d.id === destinationId);

  useEffect(() => {
    if (!selectedDest?.preferentialCustoms) setPreferentialCustoms(false);
  }, [selectedDest?.preferentialCustoms, destinationId]);

  const selectedAddons = useMemo(
    () => activeAddons.filter((item) => addons.includes(item.id)),
    [activeAddons, addons],
  );

  const hasPriceInput = price.trim().length > 0 && Number.isFinite(Number.parseFloat(price)) && Number.parseFloat(price) > 0;
  const formatUsd = (value: number) => (hasPriceInput ? `$${value.toLocaleString()}` : "—");

  const result = useMemo(() => {
    const usd = (parseFloat(price) || 0) * (RATES[currency] || 1);
    const commission = Math.round(usd * 0.07 + 400);
    const delivery = selectedDest?.deliveryUsd ?? 0;
    const customsBase =
      customs === "Да" ? Math.round(usd * (calc.customsRatePercent / 100) + calc.customsFixedUsd) : 0;
    const preferentialApplied =
      customs === "Да" && Boolean(selectedDest?.preferentialCustoms && preferentialCustoms);
    const mult = Math.min(Math.max(calc.preferentialCustomsMultiplier, 0), 1);
    const customsFee = preferentialApplied ? Math.round(customsBase * mult) : customsBase;
    const certBase = 350;
    const addonsTotal = selectedAddons.reduce((sum, item) => sum + item.priceUsd, 0);
    const total = Math.round(usd + commission + delivery + customsFee + certBase + addonsTotal);
    return {
      usd: Math.round(usd),
      commission,
      delivery,
      customsFee,
      preferentialApplied,
      certBase,
      addonsTotal,
      total,
    };
  }, [
    price,
    currency,
    customs,
    preferentialCustoms,
    addons,
    selectedAddons,
    selectedDest,
    calc.customsRatePercent,
    calc.customsFixedUsd,
    calc.preferentialCustomsMultiplier,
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
        "Страна доставки": selectedDest?.label ?? "—",
        "Стоимость авто за границей": price.trim() ? `${price} ${currency}` : "—",
        "Год выпуска": year.trim() || "—",
        "Объём двигателя, л": engineType === "Электро" ? "—" : engineVol.trim() || "—",
        "Тип двигателя": engineType || "—",
        "Тип кузова": body || "—",
        Растаможка: customs || "—",
        "Льготная растаможка": result.preferentialApplied ? "Да" : "Нет",
        "Цена авто (USD)": hasPriceInput ? result.usd : "—",
        "Комиссия (USD)": hasPriceInput ? result.commission : "—",
        "Доставка (USD)": hasPriceInput ? result.delivery : "—",
        "Таможня (USD)": hasPriceInput ? result.customsFee : "—",
        "Сертификация (USD)": hasPriceInput ? result.certBase : "—",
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

  return (
    <>
    <section id="calculator" className={cn("relative overflow-hidden bg-background py-12 lg:py-16", className)}>
      <div className="absolute -top-40 -right-40 h-[500px] w-[500px] bg-radial-gold opacity-50" />
      <div className="container relative">
        <div className="mb-8 max-w-3xl">
          <div className="mb-4 text-xs uppercase tracking-[0.3em] text-accent">Калькулятор</div>
          <h1 className="text-balance text-4xl font-bold lg:text-5xl">Калькулятор стоимости авто под ключ</h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Укажите параметры авто — получите ориентир по цене «под ключ» и понятную разбивку расходов. Точную сумму
            менеджер подтвердит после проверки лота.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-5">
          <div className="rounded-3xl border border-border bg-card p-6 shadow-card lg:col-span-3 lg:p-8">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Страна покупки">
                <Select value={country || undefined} onValueChange={handleCountryChange} disabled={!sourceCountries.length}>
                  <SelectTrigger>
                    <SelectValue placeholder="Выберите страну" />
                  </SelectTrigger>
                  <SelectContent>
                    {sourceCountries.map((item) => (
                      <SelectItem key={item.id} value={item.label}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Страна доставки (куда везём)">
                <Select value={destinationId} onValueChange={setDestinationId} disabled={!sortedDestinations.length}>
                  <SelectTrigger>
                    <SelectValue placeholder="Выберите страну" />
                  </SelectTrigger>
                  <SelectContent>
                    {sortedDestinations.map((d) => (
                      <SelectItem key={d.id} value={d.id}>
                        {d.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Стоимость авто за границей">
                <Input type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Например, 25000" />
              </Field>
              <Field label="Валюта">
                <Select value={currency} onValueChange={setCurrency}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.keys(RATES).map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Год выпуска">
                <Input type="number" value={year} onChange={(e) => setYear(e.target.value)} placeholder="2022" />
              </Field>
              <Field label="Тип двигателя">
                <Select value={engineType || undefined} onValueChange={setEngineType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Выберите тип" />
                  </SelectTrigger>
                  <SelectContent>
                    {["Бензин", "Дизель", "Гибрид", "Электро"].map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Объем двигателя, л">
                <Input
                  value={engineVol}
                  onChange={(e) => setEngineVol(e.target.value)}
                  disabled={engineType === "Электро"}
                  placeholder={engineType === "Электро" ? "Не применимо" : "2.0"}
                  className={engineType === "Электро" ? "opacity-60" : undefined}
                />
              </Field>
              <Field label="Тип кузова">
                <Select value={body || undefined} onValueChange={setBody}>
                  <SelectTrigger>
                    <SelectValue placeholder="Выберите кузов" />
                  </SelectTrigger>
                  <SelectContent>
                    {["Седан", "Кроссовер", "Внедорожник", "Хэтчбек", "Минивэн"].map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Растаможка">
                <Select
                  value={customs || undefined}
                  onValueChange={(v) => {
                    setCustoms(v);
                    if (v === "Нет") setPreferentialCustoms(false);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Выберите вариант" />
                  </SelectTrigger>
                  <SelectContent>
                    {["Да", "Нет"].map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              {customs === "Да" && selectedDest?.preferentialCustoms && (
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
            </div>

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
          </div>

          <motion.div
            key={`${hasPriceInput}-${result.total}-${selectedAddons.map((item) => item.id).join(",")}`}
            initial={{ opacity: 0.6, scale: 0.99 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="relative overflow-hidden rounded-3xl bg-surface-dark p-8 text-on-dark shadow-elevated lg:col-span-2"
          >
            <div className="absolute -top-20 -right-20 h-64 w-64 bg-radial-gold" />
            <div className="relative">
              <div className="mb-3 flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-accent">
                <Sparkles className="h-4 w-4" /> Предварительный расчет
              </div>
              <Row label="Цена авто" value={formatUsd(result.usd)} />
              <Row label="Комиссия компании" value={formatUsd(result.commission)} />
              <Row label="Доставка" value={formatUsd(result.delivery)} />
              <Row label={customsRowLabel} value={formatUsd(result.customsFee)} />
              <Row label="Сертификация" value={formatUsd(result.certBase)} />
              {selectedAddons.map((item) => (
                <Row key={item.id} label={item.label} value={formatUsd(item.priceUsd)} />
              ))}

              <div className="mt-5 border-t border-white/10 pt-5">
                <div className="text-sm text-on-dark/60">Итоговая стоимость</div>
                <div className="mt-1 text-4xl font-bold text-accent lg:text-5xl">{formatUsd(result.total)}</div>
              </div>

              {!hasPriceInput ? (
                <p className="mt-4 text-xs leading-relaxed text-on-dark/50">
                  Укажите стоимость авто за границей — покажем ориентир по сумме «под ключ».
                </p>
              ) : null}

              <p className="mt-5 text-xs leading-relaxed text-on-dark/50">
                Расчет является предварительным. Точная стоимость зависит от конкретного автомобиля, курса валют,
                логистики и требований по оформлению.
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
          </motion.div>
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

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="space-y-2">
    <Label className="text-sm font-medium">{label}</Label>
    {children}
  </div>
);

const Row = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-center justify-between py-2 text-sm">
    <span className="text-on-dark/70">{label}</span>
    <span className="font-semibold">{value}</span>
  </div>
);
