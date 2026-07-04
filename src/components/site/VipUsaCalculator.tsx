import { useMemo, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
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
import {
  VIP_AUCTION_PORTS,
  VIP_BY_USD,
  computeVipUsaEstimate,
  type VipAdditionalService,
  type VipCarAge,
  type VipDeliveryCountry,
  type VipFlags,
  type VipServicePackage,
  type VipTransportType,
} from "@/lib/vipUsaCalculatorEstimate";
import { scrollToAnchorCentered } from "@/lib/scrollAnchor";
import { useToast } from "@/hooks/use-toast";
import { LeadSubmitError, submitLead } from "@/lib/leads/submitLead";
import { detectPhoneCountryId, formatFullPhone, isValidLocalPhone } from "@/lib/phoneCountries";
import usaHero from "@/assets/country-usa.jpg";

const CAR_USD_MAX = 100_000;

const TRANSPORT_OPTIONS: { value: VipTransportType; label: string }[] = [
  { value: "sedan", label: "Седан" },
  { value: "suv", label: "Кроссовер / внедорожник" },
  { value: "pickup", label: "Пикап" },
  { value: "coupe", label: "Купе" },
];

const AGE_OPTIONS: { value: VipCarAge; label: string }[] = [
  { value: "lt1", label: "Менее года" },
  { value: "y1_3", label: "1–3 года" },
  { value: "y3_5", label: "3–5 лет" },
  { value: "y5p", label: "Старше 5 лет" },
];

const DELIVERY_OPTIONS: { value: VipDeliveryCountry; label: string }[] = [
  { value: "by", label: "Беларусь" },
  { value: "kz", label: "Казахстан" },
  { value: "other", label: "Другая страна" },
];

const PACKAGE_OPTIONS: { value: VipServicePackage; label: string }[] = [
  { value: "1", label: "Пакет №1" },
  { value: "2", label: "Пакет №2" },
  { value: "3", label: "Пакет №3" },
];

const ADDITIONAL_SERVICE_OPTIONS: { value: VipAdditionalService; label: string }[] = [
  { value: "none", label: "Не выбрано" },
  { value: "inspection", label: "Осмотр на площадке" },
  { value: "extended", label: "Расширенное сопровождение" },
];

const FLAG_ROWS: { key: keyof VipFlags; label: string }[] = [
  { key: "insurance", label: "Страхование" },
  { key: "klaipedaMinsk", label: "Доставка Клайпеда — Минск" },
  { key: "hybrid", label: "Гибрид" },
  { key: "docsRedo", label: "Переделка документов" },
  { key: "preferentialCustoms", label: "Льготная растаможка" },
  { key: "ev", label: "Электромобиль" },
  { key: "specialAccount", label: "Специальный аккаунт" },
];

const defaultFlags: VipFlags = {
  insurance: false,
  klaipedaMinsk: false,
  hybrid: false,
  docsRedo: false,
  preferentialCustoms: false,
  ev: false,
  specialAccount: false,
};

export const VipUsaCalculator = ({ className }: { className?: string }) => {
  const [carUsd, setCarUsd] = useState(49_379);
  const [transportType, setTransportType] = useState<VipTransportType>("sedan");
  const [carAge, setCarAge] = useState<VipCarAge>("lt1");
  const [engineCc, setEngineCc] = useState("2000");
  const [auctionPortId, setAuctionPortId] = useState(VIP_AUCTION_PORTS[0].id);
  const [deliveryCountry, setDeliveryCountry] = useState<VipDeliveryCountry>("by");
  const [additionalService, setAdditionalService] = useState<VipAdditionalService>("none");
  const [servicePackage, setServicePackage] = useState<VipServicePackage>("2");
  const [flags, setFlags] = useState<VipFlags>({ ...defaultFlags });

  const [leadModalOpen, setLeadModalOpen] = useState(false);
  const [leadStep, setLeadStep] = useState<"form" | "success">("form");
  const [leadName, setLeadName] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [leadPhoneCountryId, setLeadPhoneCountryId] = useState(detectPhoneCountryId);
  const [leadPhoneLocal, setLeadPhoneLocal] = useState("");
  const [leadMessenger, setLeadMessenger] = useState("");
  const [leadSubmitting, setLeadSubmitting] = useState(false);
  const { toast } = useToast();

  const engineCcNum = Math.max(0, parseInt(engineCc.replace(/\D/g, ""), 10) || 0);

  const estimate = useMemo(
    () =>
      computeVipUsaEstimate({
        carUsd,
        transportType,
        carAge,
        engineCc: engineCcNum || 2000,
        auctionPortId,
        deliveryCountry,
        servicePackage,
        additionalService,
        flags,
      }),
    [
      carUsd,
      transportType,
      carAge,
      engineCcNum,
      auctionPortId,
      deliveryCountry,
      servicePackage,
      additionalService,
      flags,
    ],
  );

  const sliderPercent = CAR_USD_MAX > 0 ? clampPercent((carUsd / CAR_USD_MAX) * 100) : 0;

  const setFlag = (key: keyof VipFlags, value: boolean) => {
    setFlags((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "ev" && value) next.hybrid = false;
      if (key === "hybrid" && value) next.ev = false;
      return next;
    });
  };

  const handleCarUsdSlider = (values: number[]) => {
    const v = values[0];
    if (typeof v === "number") setCarUsd(Math.round(v));
  };

  const handleEngineInput = (raw: string) => {
    setEngineCc(raw.replace(/[^\d]/g, "").slice(0, 5));
  };

  const handleCalculateClick = () => {
    const el = document.getElementById("vip-result");
    el?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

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

    const port = VIP_AUCTION_PORTS.find((item) => item.id === auctionPortId);
    const enabledFlags = FLAG_ROWS.filter((row) => flags[row.key]).map((row) => row.label);

    setLeadSubmitting(true);
    try {
      await submitLead({
        source: "vip_calculator",
        contact: {
          name,
          email,
          phone: formatFullPhone(leadPhoneCountryId, leadPhoneLocal),
          messenger: leadMessenger.trim() || undefined,
        },
        context: {
          "Стоимость авто (USD)": carUsd,
          "Тип кузова": TRANSPORT_OPTIONS.find((item) => item.value === transportType)?.label ?? transportType,
          "Возраст авто": AGE_OPTIONS.find((item) => item.value === carAge)?.label ?? carAge,
          "Объём двигателя, см³": engineCcNum || engineCc,
          "Аукцион / город": port?.label ?? auctionPortId,
          "Порт отгрузки США": port?.usPort ?? "—",
          "Страна доставки": DELIVERY_OPTIONS.find((item) => item.value === deliveryCountry)?.label ?? deliveryCountry,
          "Пакет услуг": PACKAGE_OPTIONS.find((item) => item.value === servicePackage)?.label ?? servicePackage,
          "Доп. услуга":
            ADDITIONAL_SERVICE_OPTIONS.find((item) => item.value === additionalService)?.label ?? additionalService,
          "Опции": enabledFlags.length ? enabledFlags.join(", ") : "—",
          "Аукционный сбор (USD)": estimate.auctionFeeUsd,
          "Доставка до порта США (USD)": estimate.transportToPortUsd,
          "Доставка в Клайпеду (USD)": estimate.klaipedaUsd,
          "Пошлина (USD)": estimate.customsDutyUsd,
          "Услуги компании (BYN)": estimate.ourServicesByn,
          "Итого (USD)": estimate.totalUsd,
        },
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

  return (
    <>
      <section className={cn("relative overflow-hidden bg-muted/40 py-8 lg:py-16", className)}>
        <div className="absolute -top-32 right-0 h-[420px] w-[420px] bg-radial-gold opacity-40" aria-hidden />
        <div className="container relative">
          <div className="mb-6 grid items-center gap-5 lg:mb-12 lg:grid-cols-2 lg:gap-12">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.28em] text-accent lg:mb-3">США · Литва · Беларусь</p>
              <h1 className="text-balance text-2xl font-bold tracking-tight sm:text-3xl lg:text-5xl">
                Калькулятор доставки авто из США
              </h1>
              <p className="mt-2 max-w-xl text-sm text-muted-foreground lg:mt-4 lg:text-lg">
                Схема: покупка на аукционе США, доставка в порт, переброска в Клайпеду и оформление. Сумма ниже — ориентир:
                курс и пошлины меняются, перед оплатой зафиксируем условия письменно.
              </p>
            </div>
            <div className="relative aspect-[16/10] overflow-hidden rounded-3xl border border-border shadow-card">
              <img
                src={usaHero}
                alt="Автомобили из США"
                width={1200}
                height={750}
                className="h-full w-full object-cover transition-transform duration-500 ease-out hover:scale-[1.02]"
                loading="eager"
                decoding="async"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
              <p className="absolute bottom-4 left-4 right-4 text-sm font-medium text-white/95">
                Аукцион США → порт → Клайпеда → Минск
              </p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-5">
            <div className="rounded-3xl border border-border bg-card p-6 shadow-card lg:col-span-3 lg:p-8">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Страна покупки">
                  <Select value="usa_lt" disabled>
                    <SelectTrigger className="rounded-2xl bg-secondary/50">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="usa_lt">США через Литву (Клайпеда)</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>

                <Field label="Тип транспорта">
                  <Select value={transportType} onValueChange={(v) => setTransportType(v as VipTransportType)}>
                    <SelectTrigger className="rounded-2xl bg-secondary/50">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TRANSPORT_OPTIONS.map((o) => (
                        <SelectItem key={o.value} value={o.value}>
                          {o.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>

                <div className="sm:col-span-2">
                  <Field label={`Стоимость авто в USD (до ${CAR_USD_MAX.toLocaleString("ru-RU")} $)`}>
                    <div className="relative rounded-2xl border border-border bg-secondary/30 px-4 pb-5 pt-10">
                      <div
                        className="pointer-events-none absolute top-2 z-10 -translate-x-1/2 rounded-lg bg-accent px-2.5 py-1 text-xs font-bold text-accent-foreground shadow-md transition-[left] duration-150 ease-out"
                        style={{ left: `${sliderPercent}%` }}
                        aria-hidden
                      >
                        ${carUsd.toLocaleString("ru-RU")}
                      </div>
                      <Slider
                        value={[carUsd]}
                        min={0}
                        max={CAR_USD_MAX}
                        step={100}
                        onValueChange={handleCarUsdSlider}
                        className="[&_[class~=bg-primary]]:bg-accent"
                        aria-label="Стоимость авто в долларах США"
                      />
                    </div>
                    <Input
                      type="number"
                      min={0}
                      max={CAR_USD_MAX}
                      value={carUsd}
                      onChange={(e) => {
                        const raw = e.target.value;
                        if (raw === "") {
                          setCarUsd(0);
                          return;
                        }
                        const n = parseInt(raw, 10);
                        if (Number.isNaN(n)) return;
                        setCarUsd(clampNumber(n, 0, CAR_USD_MAX));
                      }}
                      className="mt-3 rounded-2xl border-border bg-secondary/50 text-base font-semibold transition-shadow duration-200 focus-visible:ring-2 focus-visible:ring-accent"
                      aria-label="Стоимость авто в USD, число"
                    />
                  </Field>
                </div>

                <Field label="Возраст авто, лет">
                  <Select value={carAge} onValueChange={(v) => setCarAge(v as VipCarAge)}>
                    <SelectTrigger className="rounded-2xl bg-secondary/50">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {AGE_OPTIONS.map((o) => (
                        <SelectItem key={o.value} value={o.value}>
                          {o.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>

                <Field label="Объём двигателя, см³">
                  <Input
                    value={engineCc}
                    onChange={(e) => handleEngineInput(e.target.value)}
                    placeholder="2000"
                    className="rounded-2xl border-border bg-secondary/50 transition-shadow duration-200 focus-visible:ring-2 focus-visible:ring-accent"
                    inputMode="numeric"
                    aria-label="Объём двигателя в кубических сантиметрах"
                  />
                </Field>

                <Field label="Площадка (аукцион)">
                  <Select value={auctionPortId} onValueChange={setAuctionPortId}>
                    <SelectTrigger className="rounded-2xl bg-secondary/50">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {VIP_AUCTION_PORTS.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>

                <Field label="Доставка в">
                  <Select value={deliveryCountry} onValueChange={(v) => setDeliveryCountry(v as VipDeliveryCountry)}>
                    <SelectTrigger className="rounded-2xl bg-secondary/50">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {DELIVERY_OPTIONS.map((o) => (
                        <SelectItem key={o.value} value={o.value}>
                          {o.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>

                <Field label="Дополнительный сервис">
                  <Select
                    value={additionalService}
                    onValueChange={(v) => setAdditionalService(v as VipAdditionalService)}
                  >
                    <SelectTrigger className="rounded-2xl bg-secondary/50">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ADDITIONAL_SERVICE_OPTIONS.map((o) => (
                        <SelectItem key={o.value} value={o.value}>
                          {o.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>

                <Field label="Пакет услуг">
                  <Select value={servicePackage} onValueChange={(v) => setServicePackage(v as VipServicePackage)}>
                    <SelectTrigger className="rounded-2xl bg-secondary/50">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PACKAGE_OPTIONS.map((o) => (
                        <SelectItem key={o.value} value={o.value}>
                          {o.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              </div>

              <div className="mt-7">
                <Label className="mb-3 block text-sm font-semibold">Опции</Label>
                <div className="grid gap-3 sm:grid-cols-2">
                  {FLAG_ROWS.map((row) => (
                    <label
                      key={row.key}
                      className="flex cursor-pointer items-center gap-3 rounded-2xl border border-border bg-secondary/20 p-3 transition-colors duration-200 hover:border-accent/40"
                    >
                      <Checkbox
                        checked={flags[row.key]}
                        onCheckedChange={(v) => setFlag(row.key, v === true)}
                        aria-label={row.label}
                      />
                      <span className="text-sm font-medium leading-snug">{row.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <Button
                type="button"
                variant="hero"
                size="lg"
                onClick={handleCalculateClick}
                className="mt-8 h-auto min-h-14 w-full rounded-2xl px-8 py-3.5 text-base font-semibold shadow-gold transition-transform duration-200 hover:-translate-y-0.5"
              >
                Рассчитать
              </Button>
            </div>

            <motion.div
              id="vip-result"
              initial={{ opacity: 0.92 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
              className="relative flex flex-col overflow-hidden rounded-3xl bg-surface-dark text-on-dark shadow-elevated lg:col-span-2"
            >
              <div className="absolute -right-16 -top-16 h-56 w-56 bg-radial-gold opacity-70" aria-hidden />
              <div className="relative flex flex-1 flex-col p-6 sm:p-8">
                <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-accent">
                  <Sparkles className="h-4 w-4" aria-hidden />
                  Предварительный расчёт
                </div>
                <p className="mb-5 text-xs leading-relaxed text-on-dark/55">
                  Доставка в порт США и морем в Клайпеду считается от выбранной площадки. Таможенные платежи — ориентир в
                  BYN с переводом в USD по курсу {VIP_BY_USD.toFixed(2)} для итога.
                </p>

                <div className="space-y-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-on-dark/45">Покупка и доставка</p>
                  <ResultRow label="Стоимость авто" value={`${estimate.carUsd.toLocaleString("ru-RU")} $`} />
                  <ResultRow label="Аукционный сбор" value={`${estimate.auctionFeeUsd.toLocaleString("ru-RU")} $`} />
                  <ResultRow label="Транспортировка в порт" value={`${estimate.transportToPortUsd.toLocaleString("ru-RU")} $`} />
                  <ResultRow
                    label="Доставка от порта до Клайпеды"
                    value={`${estimate.klaipedaUsd.toLocaleString("ru-RU")} $`}
                    hint={`Порт: ${estimate.usPortLabel}`}
                  />
                  <ResultRow
                    label="Стоимость наших услуг"
                    value={`${estimate.ourServicesByn.toLocaleString("ru-RU")} BYN`}
                    hint={estimate.ourServicesNote}
                  />
                  {estimate.insuranceUsd > 0 && (
                    <ResultRow label="Страхование (опция)" value={`${estimate.insuranceUsd.toLocaleString("ru-RU")} $`} />
                  )}
                  {estimate.klaipedaMinskUsd > 0 && (
                    <ResultRow label="Доставка Клайпеда — Минск" value={`${estimate.klaipedaMinskUsd.toLocaleString("ru-RU")} $`} />
                  )}
                  {estimate.docsRedoUsd > 0 && (
                    <ResultRow label="Переделка документов" value={`${estimate.docsRedoUsd.toLocaleString("ru-RU")} $`} />
                  )}
                </div>

                <div className="mt-6 space-y-1 border-t border-white/10 pt-5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-on-dark/45">Растаможка и оформление</p>
                  <ResultRow
                    label="Таможенная пошлина (ориентир)"
                    value={`${estimate.customsDutyUsd.toLocaleString("ru-RU")} $`}
                    hint={`≈ ${estimate.customsDutyEur.toLocaleString("ru-RU")} €`}
                  />
                  <ResultRow label="Таможенный сбор" value={`${estimate.customsFeeByn.toLocaleString("ru-RU")} BYN`} />
                  <ResultRow label="Утилизационный сбор" value={`${estimate.recyclingFeeByn.toLocaleString("ru-RU")} BYN`} />
                  <ResultRow label="Расходы на СВХ" value={`${estimate.warehouseByn.toLocaleString("ru-RU")} BYN`} />
                </div>

                <div className="mt-6 rounded-2xl border border-emerald-500/35 bg-emerald-950/45 p-4 text-sm leading-relaxed text-emerald-50/95">
                  <p className="font-semibold text-emerald-100">В пакет входит</p>
                  <ul className="mt-2 list-inside list-disc space-y-1 text-emerald-50/90">
                    <li>Подбор и проверка лотов</li>
                    <li>До 3 отчётов по истории (Carfax / аналоги)</li>
                    <li>Доставка до Минска и трекинг</li>
                    <li>Фотоотчёт, помощь на таможне</li>
                  </ul>
                </div>

                <div className="mt-6 flex flex-col gap-3">
                  <Button
                    type="button"
                    onClick={handleOpenLeadModal}
                    variant="hero"
                    size="lg"
                    className="h-auto min-h-14 w-full rounded-2xl px-10 py-3.5 text-base font-semibold sm:px-14"
                  >
                    Отправить расчёт менеджеру
                  </Button>
                  <Button asChild variant="darkOutline" size="lg" className="h-auto min-h-14 w-full rounded-2xl px-10 py-3.5 sm:px-14">
                    <AnimatedLink
                      to="/#contacts"
                      className="w-full justify-center text-center text-base font-semibold"
                      onClick={(e) => {
                        e.preventDefault();
                        handleScrollToContacts();
                      }}
                    >
                      Получить точное предложение
                    </AnimatedLink>
                  </Button>
                </div>
              </div>

              <div className="border-t border-black/20 bg-accent px-6 py-4 text-center sm:px-8">
                <p className="text-lg font-extrabold tracking-tight text-accent-foreground sm:text-xl">
                  Итоговая сумма:{" "}
                  <span className="whitespace-nowrap">{estimate.totalUsd.toLocaleString("ru-RU")} $</span>
                </p>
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
                <DialogTitle className="text-xl font-bold tracking-tight">Расчёт по США</DialogTitle>
                <DialogDescription className="text-left text-muted-foreground">
                  Оставьте свои контакты — менеджер свяжется с вами в ближайшее время.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleLeadSubmit} className="space-y-4 px-6 py-5">
                <LeadContactFormFields
                  idPrefix="vip-lead"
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
                <DialogTitle className="text-xl font-bold tracking-tight">Спасибо!</DialogTitle>
                <DialogDescription className="text-base text-muted-foreground">
                  Менеджер свяжется с вами и уточнит детали по доставке из США.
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

const ResultRow = ({ label, value, hint }: { label: string; value: string; hint?: string }) => (
  <div className="py-2">
    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-sm">
      <span className="text-on-dark/72">{label}</span>
      <span className="font-semibold tabular-nums">{value}</span>
    </div>
    {hint ? <p className="mt-0.5 text-xs text-on-dark/48">{hint}</p> : null}
  </div>
);

const clampNumber = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

const clampPercent = (p: number) => Math.min(96, Math.max(4, p));
