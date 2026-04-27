import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Gauge, Fuel, MapPin } from "lucide-react";
import santafe from "@/assets/car-santafe.jpg";
import zeekr from "@/assets/car-zeekr.jpg";
import tesla from "@/assets/car-tesla.jpg";
import sorento from "@/assets/car-sorento.jpg";
import liauto from "@/assets/car-liauto.jpg";
import bmw from "@/assets/car-bmw.jpg";

type Car = {
  id: string;
  title: string;
  year: number;
  country: "Корея" | "Китай" | "США";
  flag: string;
  priceAbroad: number;
  turnkey: number;
  mileage: number;
  engine: "Бензин" | "Дизель" | "Гибрид" | "Электро";
  img: string;
  delivery: string;
};

const CARS: Car[] = [
  { id: "1", title: "Hyundai Santa Fe", year: 2021, country: "Корея", flag: "🇰🇷", priceAbroad: 19500, turnkey: 27900, mileage: 62000, engine: "Дизель", img: santafe, delivery: "30–45 дней" },
  { id: "2", title: "Zeekr 001", year: 2023, country: "Китай", flag: "🇨🇳", priceAbroad: 31000, turnkey: 38500, mileage: 12000, engine: "Электро", img: zeekr, delivery: "25–40 дней" },
  { id: "3", title: "Tesla Model Y", year: 2022, country: "США", flag: "🇺🇸", priceAbroad: 29000, turnkey: 36900, mileage: 28000, engine: "Электро", img: tesla, delivery: "40–60 дней" },
  { id: "4", title: "Kia Sorento", year: 2020, country: "Корея", flag: "🇰🇷", priceAbroad: 18000, turnkey: 25700, mileage: 74000, engine: "Дизель", img: sorento, delivery: "30–45 дней" },
  { id: "5", title: "Li Auto L7", year: 2023, country: "Китай", flag: "🇨🇳", priceAbroad: 34000, turnkey: 42000, mileage: 10000, engine: "Гибрид", img: liauto, delivery: "25–40 дней" },
  { id: "6", title: "BMW X5", year: 2021, country: "США", flag: "🇺🇸", priceAbroad: 39000, turnkey: 49500, mileage: 45000, engine: "Бензин", img: bmw, delivery: "40–60 дней" },
];

const FILTERS = ["Все", "Корея", "Китай", "США"] as const;
const ENGINES = ["Все", "Бензин", "Дизель", "Гибрид", "Электро"] as const;

export const Cars = () => {
  const [country, setCountry] = useState<(typeof FILTERS)[number]>("Все");
  const [engine, setEngine] = useState<(typeof ENGINES)[number]>("Все");

  const list = useMemo(
    () =>
      CARS.filter((c) => (country === "Все" || c.country === country) && (engine === "Все" || c.engine === engine)),
    [country, engine]
  );

  return (
    <section id="cars" className="py-24 lg:py-32 bg-secondary/40">
      <div className="container">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <div className="text-accent text-xs uppercase tracking-[0.3em] mb-4">Каталог</div>
            <h2 className="text-4xl lg:text-5xl font-bold text-balance">Примеры авто, которые мы привозим</h2>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-8">
          <FilterGroup label="Страна">
            {FILTERS.map((f) => (
              <Chip key={f} active={country === f} onClick={() => setCountry(f)}>{f}</Chip>
            ))}
          </FilterGroup>
          <FilterGroup label="Двигатель">
            {ENGINES.map((e) => (
              <Chip key={e} active={engine === e} onClick={() => setEngine(e)}>{e}</Chip>
            ))}
          </FilterGroup>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {list.map((c, i) => (
            <motion.article
              key={c.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: i * 0.05 }}
              className="group bg-card border border-border rounded-3xl overflow-hidden hover:shadow-card hover:-translate-y-1 transition-all"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                <img src={c.img} alt={`${c.title} ${c.year}`} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                <div className="absolute top-3 left-3 bg-background/90 backdrop-blur-md rounded-full px-3 py-1.5 text-sm font-semibold flex items-center gap-1.5">
                  <span>{c.flag}</span> {c.country}
                </div>
                <div className="absolute top-3 right-3 bg-gradient-gold text-accent-foreground rounded-full px-3 py-1.5 text-xs font-bold">
                  {c.engine}
                </div>
              </div>
              <div className="p-6">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div>
                    <h3 className="text-xl font-bold">{c.title}</h3>
                    <div className="text-sm text-muted-foreground">{c.year} год</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-muted-foreground">от</div>
                    <div className="text-2xl font-bold text-accent">${c.turnkey.toLocaleString()}</div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground mb-4">
                  <Stat icon={Gauge}>{(c.mileage / 1000).toFixed(0)}k км</Stat>
                  <Stat icon={Fuel}>{c.engine}</Stat>
                  <Stat icon={MapPin}>{c.delivery}</Stat>
                </div>

                <div className="text-xs text-muted-foreground mb-4">
                  Цена за рубежом: <span className="font-semibold text-foreground">${c.priceAbroad.toLocaleString()}</span>
                </div>

                <div className="flex gap-2">
                  <Button asChild size="sm" variant="hero" className="flex-1">
                    <a href="#contacts">Запросить</a>
                  </Button>
                  <Button asChild size="sm" variant="goldOutline" className="flex-1">
                    <a href="#calculator">Похожий расчет</a>
                  </Button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
};

const Chip = ({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) => (
  <button
    onClick={onClick}
    className={`text-sm px-4 py-2 rounded-full border transition-all ${
      active
        ? "bg-foreground text-background border-foreground"
        : "bg-background border-border hover:border-accent"
    }`}
  >
    {children}
  </button>
);

const FilterGroup = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex items-center gap-2 flex-wrap">
    <span className="text-xs uppercase tracking-widest text-muted-foreground mr-1">{label}:</span>
    {children}
  </div>
);

const Stat = ({ icon: Icon, children }: { icon: any; children: React.ReactNode }) => (
  <div className="flex items-center gap-1.5 bg-secondary rounded-lg px-2 py-1.5">
    <Icon className="w-3.5 h-3.5" />
    <span className="truncate">{children}</span>
  </div>
);