import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "@/hooks/use-toast";
import { Sparkles } from "lucide-react";

const RATES: Record<string, number> = { USD: 1, EUR: 1.08, KRW: 0.00073, CNY: 0.14 };

const ADDONS = [
  { id: "selection", label: "Подбор автомобиля", price: 300 },
  { id: "history", label: "Проверка истории", price: 80 },
  { id: "video", label: "Фото/видео осмотр", price: 120 },
  { id: "delivery", label: "Доставка до города клиента", price: 600 },
  { id: "cert", label: "Сертификация", price: 450 },
  { id: "insurance", label: "Страхование доставки", price: 250 },
];

const COUNTRY_DELIVERY: Record<string, number> = { Корея: 1800, Китай: 1500, США: 2400 };

export const CalculatorSection = () => {
  const [country, setCountry] = useState("Корея");
  const [price, setPrice] = useState("19500");
  const [currency, setCurrency] = useState("USD");
  const [year, setYear] = useState("2021");
  const [engineVol, setEngineVol] = useState("2.0");
  const [engineType, setEngineType] = useState("Бензин");
  const [body, setBody] = useState("Кроссовер");
  const [city, setCity] = useState("");
  const [customs, setCustoms] = useState("Да");
  const [addons, setAddons] = useState<string[]>(["history"]);

  const result = useMemo(() => {
    const usd = (parseFloat(price) || 0) * (RATES[currency] || 1);
    const commission = Math.round(usd * 0.07 + 400);
    const delivery = COUNTRY_DELIVERY[country] || 1800;
    const customsFee = customs === "Да" ? Math.round(usd * 0.18 + 600) : 0;
    const certBase = 350;
    const addonsTotal = ADDONS.filter((a) => addons.includes(a.id)).reduce((s, a) => s + a.price, 0);
    const total = Math.round(usd + commission + delivery + customsFee + certBase + addonsTotal);
    const market = Math.round(total * 1.22);
    const savings = market - total;
    return { usd: Math.round(usd), commission, delivery, customsFee, certBase, addonsTotal, total, savings };
  }, [price, currency, country, customs, addons]);

  const toggleAddon = (id: string) =>
    setAddons((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const send = () => {
    toast({ title: "Расчет отправлен менеджеру", description: "Мы свяжемся с вами в течение 15 минут." });
  };

  return (
    <section id="calculator" className="py-24 lg:py-32 bg-background relative overflow-hidden">
      <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-radial-gold opacity-50" />
      <div className="container relative">
        <div className="max-w-3xl mb-12">
          <div className="text-accent text-xs uppercase tracking-[0.3em] mb-4">Калькулятор</div>
          <h2 className="text-4xl lg:text-5xl font-bold text-balance">
            Калькулятор стоимости авто под ключ
          </h2>
          <p className="mt-4 text-muted-foreground text-lg">
            Введите параметры — увидите итоговую стоимость, экономию и структуру расходов.
          </p>
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3 bg-card border border-border rounded-3xl p-6 lg:p-8 shadow-card">
            <div className="grid sm:grid-cols-2 gap-5">
              <Field label="Страна покупки">
                <Select value={country} onValueChange={setCountry}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["Корея", "Китай", "США"].map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Стоимость авто за границей">
                <Input type="number" value={price} onChange={(e) => setPrice(e.target.value)} />
              </Field>
              <Field label="Валюта">
                <Select value={currency} onValueChange={setCurrency}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.keys(RATES).map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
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
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["Бензин", "Дизель", "Гибрид", "Электро"].map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Тип кузова">
                <Select value={body} onValueChange={setBody}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["Седан", "Кроссовер", "Внедорожник", "Хэтчбек", "Минивэн"].map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Город доставки">
                <Input placeholder="Например, Алматы" value={city} onChange={(e) => setCity(e.target.value)} />
              </Field>
              <Field label="Растаможка">
                <Select value={customs} onValueChange={setCustoms}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["Да", "Нет"].map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
            </div>

            <div className="mt-7">
              <Label className="text-sm font-semibold mb-3 block">Дополнительные услуги</Label>
              <div className="grid sm:grid-cols-2 gap-3">
                {ADDONS.map((a) => (
                  <label key={a.id} className="flex items-center gap-3 p-3 rounded-xl border border-border hover:border-accent/50 cursor-pointer transition-colors">
                    <Checkbox checked={addons.includes(a.id)} onCheckedChange={() => toggleAddon(a.id)} />
                    <span className="text-sm flex-1">{a.label}</span>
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
            className="lg:col-span-2 bg-surface-dark text-on-dark rounded-3xl p-8 shadow-elevated relative overflow-hidden"
          >
            <div className="absolute -top-20 -right-20 w-64 h-64 bg-radial-gold" />
            <div className="relative">
              <div className="flex items-center gap-2 text-accent text-xs uppercase tracking-[0.25em] mb-3">
                <Sparkles className="w-4 h-4" /> Предварительный расчет
              </div>
              <Row label="Цена авто" value={`$${result.usd.toLocaleString()}`} />
              <Row label="Комиссия компании" value={`$${result.commission.toLocaleString()}`} />
              <Row label="Доставка" value={`$${result.delivery.toLocaleString()}`} />
              <Row label="Таможенные платежи" value={`$${result.customsFee.toLocaleString()}`} />
              <Row label="Сертификация" value={`$${result.certBase.toLocaleString()}`} />
              <Row label="Доп. услуги" value={`$${result.addonsTotal.toLocaleString()}`} />

              <div className="mt-5 pt-5 border-t border-white/10">
                <div className="text-on-dark/60 text-sm">Итоговая стоимость</div>
                <div className="text-4xl lg:text-5xl font-bold text-accent mt-1">
                  ${result.total.toLocaleString()}
                </div>
                <div className="text-sm text-on-dark/70 mt-2">
                  Экономия по рынку:{" "}
                  <span className="text-accent font-semibold">~${result.savings.toLocaleString()}</span>
                </div>
              </div>

              <p className="text-xs text-on-dark/50 mt-5 leading-relaxed">
                Расчет является предварительным. Точная стоимость зависит от конкретного автомобиля,
                курса валют, страны покупки, логистики и требований по оформлению.
              </p>

              <div className="mt-6 flex flex-col gap-3">
                <Button onClick={send} variant="hero" size="lg">Отправить расчет менеджеру</Button>
                <Button asChild variant="darkOutline" size="lg">
                  <a href="#contacts">Получить точное предложение</a>
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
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