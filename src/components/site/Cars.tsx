import { useMemo, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Gauge, Fuel, MapPin, type LucideIcon } from "lucide-react";
import { CarPhotoCarousel } from "@/components/site/CarPhotoCarousel";
import { CarPhotoLightboxDialog } from "@/components/site/CarPhotoLightboxDialog";
import { useCms } from "@/lib/cms/useCms";
import { type CarCountry } from "@/lib/cms/types";
import { cn } from "@/lib/utils";

const COUNTRIES = ["Корея", "Китай", "США", "Европа", "ОАЭ"] as const satisfies readonly CarCountry[];
const FILTERS = ["Все", ...COUNTRIES] as const;
const ENGINES = ["Все", "Бензин", "Дизель", "Гибрид", "Электро"] as const;
const PRICE_FILTERS = ["Все", "до 25 000 $", "25 000 – 35 000 $", "35 000 – 50 000 $", "от 50 000 $"] as const;
type CountryFilter = (typeof FILTERS)[number];
type PriceFilter = (typeof PRICE_FILTERS)[number];

const matchesPriceTier = (turnkeyUsd: number, tier: PriceFilter): boolean => {
  switch (tier) {
    case "Все":
      return true;
    case "до 25 000 $":
      return turnkeyUsd < 25_000;
    case "25 000 – 35 000 $":
      return turnkeyUsd >= 25_000 && turnkeyUsd < 35_000;
    case "35 000 – 50 000 $":
      return turnkeyUsd >= 35_000 && turnkeyUsd < 50_000;
    case "от 50 000 $":
      return turnkeyUsd >= 50_000;
    default:
      return true;
  }
};

const COUNTRY_FLAGS: Record<CarCountry, string> = {
  Корея: "kr",
  Китай: "cn",
  США: "us",
  Европа: "eu",
  ОАЭ: "ae",
};

export const Cars = () => {
  const { content } = useCms();
  const [country, setCountry] = useState<CountryFilter>("Все");
  const [engine, setEngine] = useState<(typeof ENGINES)[number]>("Все");
  const [priceTier, setPriceTier] = useState<PriceFilter>("Все");
  const [photoLightbox, setPhotoLightbox] = useState<{ photos: string[]; title: string } | null>(null);
  const heading = content.sectionHeadings.cars;

  const publishedCars = useMemo(
    () => content.cars.filter((car) => car.published).sort((a, b) => a.sortOrder - b.sortOrder),
    [content.cars],
  );

  const listAfterCountryEngine = useMemo(
    () =>
      publishedCars.filter((car) => (country === "Все" || car.country === country) && (engine === "Все" || car.engine === engine)),
    [publishedCars, country, engine],
  );

  const list = useMemo(
    () => listAfterCountryEngine.filter((car) => matchesPriceTier(car.turnkey, priceTier)),
    [listAfterCountryEngine, priceTier],
  );

  const countryCounts = useMemo(
    () =>
      COUNTRIES.reduce<Record<CarCountry, number>>(
        (counts, item) => ({ ...counts, [item]: publishedCars.filter((car) => car.country === item).length }),
        { Корея: 0, Китай: 0, США: 0, Европа: 0, ОАЭ: 0 },
      ),
    [publishedCars],
  );

  const engineCounts = useMemo(
    () =>
      ENGINES.reduce<Record<(typeof ENGINES)[number], number>>(
        (counts, item) => ({
          ...counts,
          [item]: publishedCars.filter((car) => (country === "Все" || car.country === country) && (item === "Все" || car.engine === item)).length,
        }),
        { Все: 0, Бензин: 0, Дизель: 0, Гибрид: 0, Электро: 0 },
      ),
    [country, publishedCars],
  );

  const priceCounts = useMemo(
    () =>
      PRICE_FILTERS.reduce<Record<PriceFilter, number>>(
        (counts, item) => ({
          ...counts,
          [item]: listAfterCountryEngine.filter((car) => matchesPriceTier(car.turnkey, item)).length,
        }),
        { Все: 0, "до 25 000 $": 0, "25 000 – 35 000 $": 0, "35 000 – 50 000 $": 0, "от 50 000 $": 0 },
      ),
    [listAfterCountryEngine],
  );

  const hasActiveFilters = country !== "Все" || engine !== "Все" || priceTier !== "Все";
  const handleResetFilters = () => {
    setCountry("Все");
    setEngine("Все");
    setPriceTier("Все");
  };

  const handlePhotoLightboxOpenChange = (open: boolean) => {
    if (!open) setPhotoLightbox(null);
  };

  return (
    <section id="cars" className="bg-secondary/40 pb-12 pt-24 lg:pb-14 lg:pt-28">
      <div className="container">
        <div className="mb-7 max-w-2xl">
          <div className="mb-4 text-xs uppercase tracking-[0.3em] text-accent">{heading.kicker}</div>
          <h1 className="text-balance text-4xl font-bold lg:text-6xl">{heading.heading}</h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground">
            Сравните новые авто и машины с пробегом по стране, двигателю, бюджету и сроку доставки. Это реальные ориентиры для первого расчета.
          </p>
        </div>

        <div className="mb-8 rounded-[2rem] border border-border bg-card p-4 shadow-card lg:p-6">
          <div className="grid gap-6 lg:grid-cols-3 lg:items-stretch">
            <FilterGroup label="Страна">
              <div className="grid grid-cols-2 gap-2">
                {FILTERS.map((item) => (
                  <CountryChip
                    key={item}
                    active={country === item}
                    count={item === "Все" ? publishedCars.length : countryCounts[item]}
                    country={item}
                    onClick={() => setCountry(item)}
                  />
                ))}
              </div>
            </FilterGroup>
            <FilterGroup label="Двигатель">
              <div className="grid grid-cols-2 gap-2">
                {ENGINES.map((item) => (
                  <Chip key={item} active={engine === item} count={engineCounts[item]} onClick={() => setEngine(item)}>
                    {item}
                  </Chip>
                ))}
              </div>
            </FilterGroup>
            <FilterGroup label="Цена под ключ">
              <div className="grid grid-cols-2 gap-2">
                {PRICE_FILTERS.map((item) => (
                  <Chip key={item} active={priceTier === item} count={priceCounts[item]} onClick={() => setPriceTier(item)}>
                    {item}
                  </Chip>
                ))}
              </div>
            </FilterGroup>
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-5 rounded-full border border-border px-4 py-2 text-sm font-semibold text-muted-foreground transition-all duration-200 hover:-translate-y-0.5 hover:border-accent hover:text-foreground active:scale-95"
            >
              Сбросить фильтр
            </button>
          )}
        </div>

        {list.length === 0 && (
          <div className="mb-8 rounded-3xl border border-dashed border-border bg-background p-8 text-center">
            <h2 className="text-2xl font-bold">По этим параметрам авто пока нет</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              Сбросьте фильтр или оставьте заявку. Менеджер подберет свежие варианты вручную.
            </p>
            <Button type="button" variant="hero" className="mt-5" onClick={handleResetFilters}>
              Показать все авто
            </Button>
          </div>
        )}

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((c, i) => (
            <motion.article
              key={c.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: i * 0.05 }}
              className="group cursor-pointer bg-card border border-border rounded-3xl overflow-hidden hover:shadow-card hover:-translate-y-1 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
              tabIndex={0}
              onClick={() => setPhotoLightbox({ photos: [c.image, ...(c.images ?? [])], title: `${c.title} ${c.year}` })}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  setPhotoLightbox({ photos: [c.image, ...(c.images ?? [])], title: `${c.title} ${c.year}` });
                }
              }}
              aria-label={`${c.title}: открыть фото`}
            >
              <CarPhotoCarousel photos={[c.image, ...(c.images ?? [])]} alt={`${c.title} ${c.year}`}>
                <div className="absolute top-3 left-3 flex h-10 w-10 items-center justify-center rounded-full bg-background/90 shadow-soft backdrop-blur-md" aria-label={c.country}>
                  <Flag country={c.country} className="h-5 w-7" />
                </div>
                <div className="absolute top-3 right-3 bg-gradient-gold text-accent-foreground rounded-full px-3 py-1.5 text-xs font-bold">
                  {c.condition ?? (c.mileage > 0 ? "С пробегом" : "Новый")}
                </div>
              </CarPhotoCarousel>
              <div className="p-6">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div>
                    <h3 className="text-xl font-bold">{c.title}</h3>
                    <div className="text-sm text-muted-foreground">{c.year} год · {c.country}</div>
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

                <div className="flex gap-2" onClick={(event) => event.stopPropagation()} onKeyDown={(event) => event.stopPropagation()}>
                  <Button asChild size="sm" variant="hero" className="flex-1">
                    <Link to="/#contacts">Запросить</Link>
                  </Button>
                  <Button asChild size="sm" variant="goldOutline" className="flex-1">
                    <Link to="/calculator">Похожий расчет</Link>
                  </Button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
      <CarPhotoLightboxDialog
        open={photoLightbox !== null}
        onOpenChange={handlePhotoLightboxOpenChange}
        photos={photoLightbox?.photos ?? []}
        title={photoLightbox?.title ?? ""}
      />
    </section>
  );
};

const CountryChip = ({ active, count, country, onClick }: { active: boolean; count: number; country: CountryFilter; onClick: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    className={cn(
      "flex min-h-[4.25rem] w-full items-center gap-3 rounded-2xl border p-3 text-left transition-all duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.98]",
      active ? "border-foreground bg-foreground text-background shadow-soft" : "border-border bg-background hover:border-accent",
    )}
  >
    <span className="flex items-center gap-3">
      {country === "Все" ? (
        <span className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold ${active ? "bg-background/15" : "bg-secondary"}`}>
          Все
        </span>
      ) : (
        <span className={`flex h-9 w-9 items-center justify-center rounded-full ${active ? "bg-background/15" : "bg-secondary"}`}>
          <Flag country={country} className="h-5 w-7" />
        </span>
      )}
      <span>
        <span className="block text-sm font-bold">{country}</span>
        <span className={`block text-xs ${active ? "text-background/70" : "text-muted-foreground"}`}>{count} авто</span>
      </span>
    </span>
  </button>
);

const Chip = ({ active, count, onClick, children }: { active: boolean; count: number; onClick: () => void; children: React.ReactNode }) => (
  <button
    type="button"
    onClick={onClick}
    className={cn(
      "flex min-h-[4.25rem] w-full flex-col items-start justify-center gap-0.5 rounded-2xl border px-3 py-2.5 text-left text-sm font-semibold transition-all duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.98]",
      active ? "border-foreground bg-foreground text-background" : "border-border bg-background hover:border-accent",
    )}
  >
    <span className="leading-tight">{children}</span>
    <span className={cn("text-xs font-medium", active ? "text-background/70" : "text-muted-foreground")}>{count} авто</span>
  </button>
);

const FilterGroup = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex h-full min-h-0 flex-col rounded-2xl border border-border bg-background/60 p-4">
    <span className="mb-3 block text-xs font-bold uppercase tracking-[0.24em] text-muted-foreground">{label}</span>
    <div className="min-h-0 flex-1">{children}</div>
  </div>
);

const Flag = ({ country, className }: { country: CarCountry; className?: string }) => (
  <img
    src={`https://flagcdn.com/${COUNTRY_FLAGS[country]}.svg`}
    alt=""
    aria-hidden="true"
    className={`rounded-[3px] object-cover shadow-sm ${className ?? ""}`}
  />
);

const Stat = ({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) => (
  <div className="flex items-center gap-1.5 bg-secondary rounded-lg px-2 py-1.5">
    <Icon className="w-3.5 h-3.5" />
    <span className="truncate">{children}</span>
  </div>
);