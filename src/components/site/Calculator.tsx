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
import { useCms } from "@/lib/cms/useCms";
import { scrollToAnchorCentered } from "@/lib/scrollAnchor";

const RATES: Record<string, number> = { USD: 1, EUR: 1.08, KRW: 0.00073, CNY: 0.14 };

const ADDONS = [
  { id: "selection", label: "Подбор автомобиля", price: 300 },
  { id: "history", label: "Проверка истории", price: 80 },
  { id: "video", label: "Фото/видео осмотр", price: 120 },
  { id: "delivery", label: "Доставка до города клиента", price: 600 },
  { id: "cert", label: "Сертификация", price: 450 },
  { id: "insurance", label: "Страхование доставки", price: 250 },
];

export const CalculatorSection = ({ className }: { className?: string }) => {
  const { content } = useCms();
  const calc = content.calculator;

  const sortedDestinations = useMemo(
    () => [...calc.destinations].sort((a, b) => a.sortOrder - b.sortOrder),
    [calc.destinations],
  );

  const [destinationId, setDestinationId] = useState("");
  const [country, setCountry] = useState("Корея");
  const [price, setPrice] = useState("19500");
  const [currency, setCurrency] = useState("USD");
  const [year, setYear] = useState("2021");
  const [engineVol, setEngineVol] = useState("2.0");
  const [engineType, setEngineType] = useState("Бензин");
  const [body, setBody] = useState("Кроссовер");
  const [city, setCity] = useState("");
  const [customs, setCustoms] = useState("Да");
  const [preferentialCustoms, setPreferentialCustoms] = useState(false);
  const [addons, setAddons] = useState<string[]>(["history"]);

  const [leadModalOpen, setLeadModalOpen] = useState(false);
  const [leadStep, setLeadStep] = useState<"form" | "success">("form");
  const [leadName, setLeadName] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [leadPhone, setLeadPhone] = useState("");

  useEffect(() => {
    if (!sortedDestinations.length) return;
    setDestinationId((prev) => (sortedDestinations.some((d) => d.id === prev) ? prev : sortedDestinations[0].id));
  }, [sortedDestinations]);

  const selectedDest = sortedDestinations.find((d) => d.id === destinationId);

  useEffect(() => {
    if (!selectedDest?.preferentialCustoms) setPreferentialCustoms(false);
  }, [selectedDest?.preferentialCustoms, destinationId]);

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
    const addonsTotal = ADDONS.filter((a) => addons.includes(a.id)).reduce((s, a) => s + a.price, 0);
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
        setLeadPhone("");
      }, 220);
    }
  };

  const handleLeadSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = leadName.trim();
    const email = leadEmail.trim();
    const phone = leadPhone.trim();
    if (!name || !email || !phone) return;
    setLeadStep("success");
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
            Введите параметры — увидите итоговую стоимость и структуру расходов.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-5">
          <div className="rounded-3xl border border-border bg-card p-6 shadow-card lg:col-span-3 lg:p-8">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Страна покупки">
                <Select value={country} onValueChange={setCountry}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["Корея", "Китай", "США", "Европа", "ОАЭ"].map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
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
                <Input type="number" value={price} onChange={(e) => setPrice(e.target.value)} />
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
                <Input type="number" value={year} onChange={(e) => setYear(e.target.value)} />
              </Field>
              <Field label="Объем двигателя, л">
                <Input value={engineVol} onChange={(e) => setEngineVol(e.target.value)} />
              </Field>
              <Field label="Тип двигателя">
                <Select value={engineType} onValueChange={setEngineType}>
                  <SelectTrigger>
                    <SelectValue />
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
              <Field label="Тип кузова">
                <Select value={body} onValueChange={setBody}>
                  <SelectTrigger>
                    <SelectValue />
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
              <Field label="Город доставки">
                <Input placeholder="Например, Алматы" value={city} onChange={(e) => setCity(e.target.value)} />
              </Field>
              <Field label="Растаможка">
                <Select
                  value={customs}
                  onValueChange={(v) => {
                    setCustoms(v);
                    if (v === "Нет") setPreferentialCustoms(false);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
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
              <div className="grid gap-3 sm:grid-cols-2">
                {ADDONS.map((a) => (
                  <label
                    key={a.id}
                    className="flex cursor-pointer items-center gap-3 rounded-xl border border-border p-3 transition-colors hover:border-accent/50"
                  >
                    <Checkbox checked={addons.includes(a.id)} onCheckedChange={() => toggleAddon(a.id)} />
                    <span className="flex-1 text-sm">{a.label}</span>
                    <span className="text-xs text-muted-foreground">+${a.price}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <motion.div
            key={result.total}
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
              {selectedDest && (
                <p className="mb-3 text-xs text-on-dark/55">
                  Доставка в {selectedDest.label}: индикативно ${selectedDest.deliveryUsd.toLocaleString()} — задаётся в CMS.
                </p>
              )}
              <Row label="Цена авто" value={`$${result.usd.toLocaleString()}`} />
              <Row label="Комиссия компании" value={`$${result.commission.toLocaleString()}`} />
              <Row label="Доставка" value={`$${result.delivery.toLocaleString()}`} />
              <Row label={customsRowLabel} value={`$${result.customsFee.toLocaleString()}`} />
              <Row label="Сертификация" value={`$${result.certBase.toLocaleString()}`} />
              <Row label="Доп. услуги" value={`$${result.addonsTotal.toLocaleString()}`} />

              <div className="mt-5 border-t border-white/10 pt-5">
                <div className="text-sm text-on-dark/60">Итоговая стоимость</div>
                <div className="mt-1 text-4xl font-bold text-accent lg:text-5xl">${result.total.toLocaleString()}</div>
              </div>

              <p className="mt-5 text-xs leading-relaxed text-on-dark/50">
                Расчет является предварительным. Точная стоимость зависит от конкретного автомобиля, курса валют,
                логистики и требований по оформлению.
              </p>

              <div className="mt-6 flex flex-col gap-3">
                <Button type="button" onClick={handleOpenLeadModal} variant="hero" size="lg" className="w-full px-10">
                  Отправить расчет менеджеру
                </Button>
                <Button asChild variant="darkOutline" size="lg" className="w-full px-10">
                  <AnimatedLink
                    to="/#contacts"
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
                Укажите контакты — передадим менеджеру сумму ~${result.total.toLocaleString()} и параметры расчета.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleLeadSubmit} className="space-y-4 px-6 py-5">
              <div className="space-y-2">
                <Label htmlFor="lead-name">Имя</Label>
                <Input
                  id="lead-name"
                  name="name"
                  autoComplete="name"
                  required
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  placeholder="Как к вам обращаться"
                  className="rounded-xl transition-shadow duration-200 focus-visible:ring-2 focus-visible:ring-accent"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lead-email">Email</Label>
                <Input
                  id="lead-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={leadEmail}
                  onChange={(e) => setLeadEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="rounded-xl transition-shadow duration-200 focus-visible:ring-2 focus-visible:ring-accent"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lead-phone">Телефон</Label>
                <Input
                  id="lead-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  value={leadPhone}
                  onChange={(e) => setLeadPhone(e.target.value)}
                  placeholder="+7 …"
                  className="rounded-xl transition-shadow duration-200 focus-visible:ring-2 focus-visible:ring-accent"
                />
              </div>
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
                  className="rounded-full transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
                >
                  Отправить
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
