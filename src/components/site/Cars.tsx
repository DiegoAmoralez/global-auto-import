import { useMemo, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { AnimatedLink } from "@/components/site/AnimatedLink";
import { Button } from "@/components/ui/button";
import { Gauge, Fuel, MapPin, Cog, type LucideIcon } from "lucide-react";
import { CarPhotoCarousel } from "@/components/site/CarPhotoCarousel";
import { CarPhotoLightboxDialog } from "@/components/site/CarPhotoLightboxDialog";
import { useCms } from "@/lib/cms/useCms";
import { getFeaturedCarCardClass } from "@/lib/cms/carListingUi";
import { type CarCountry } from "@/lib/cms/types";
import { cn } from "@/lib/utils";

const COUNTRIES = ["Корея", "Китай", "США", "Европа", "ОАЭ"] as const satisfies readonly CarCountry[];
const FILTERS = ["Все", ...COUNTRIES] as const;
const ENGINES = ["Все", "Бензин", "Дизель", "Гибрид", "Электро"] as const;
const PRICE_FILTERS = ["Все", "до 25 000 $", "25 000 – 35 000 $", "35 000 – 50 000 $", "от 50 000 $"] as const;
type CountryFilter = (typeof FILTERS)[number];
type PriceFilter = (typeof PRICE_FILTERS)[number];

/** Короткие подписи в чипах цены — в логике фильтра остаются полные ключи */
const PRICE_FILTER_SHORT: Record<PriceFilter, string> = {
  Все: "Любая",
  "до 25 000 $": "до $25k",
  "25 000 – 35 000 $": "$25–35k",
  "35 000 – 50 000 $": "$35–50k",
  "от 50 000 $": "от $50k",
};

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
          <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground">
            Новые авто и машины с пробегом из пяти направлений — фильтруйте по стране, двигателю и бюджету. Нашли пример?
            Запросите расчёт — менеджер уточнит стоимость под ключ. Цены ориентировочны; объявления носят рекламный характер
            и не являются публичной офертой.
          </p>
        </div>

        <div
          className="mb-8 rounded-xl border border-border bg-card/90 p-3 shadow-sm backdrop-blur-sm sm:p-4"
          role="search"
          aria-label="Фильтры каталога"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3">
            <p className="text-sm font-semibold text-foreground">Фильтры</p>
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs tabular-nums text-muted-foreground">{list.length} авто</span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-xs font-semibold text-accent underline-offset-4 transition-colors duration-200 hover:text-accent/80 hover:underline active:scale-[0.98]"
                >
                  Сбросить всё
                </button>
              )}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3 sm:gap-5">
            <CatalogFilterColumn label="Страна" hint="Откуда везём">
              {FILTERS.map((item) => {
                const count = item === "Все" ? publishedCars.length : countryCounts[item];
                const disabled = item !== "Все" && count === 0;
                return (
                  <CompactCountryPill
                    key={item}
                    active={country === item}
                    count={count}
                    country={item}
                    disabled={disabled}
                    onClick={() => setCountry(item)}
                  />
                );
              })}
            </CatalogFilterColumn>
            <CatalogFilterColumn label="Двигатель" hint="Тип мотора">
              {ENGINES.map((item) => {
                const count = engineCounts[item];
                const disabled = item !== "Все" && count === 0;
                return (
                  <CompactTextPill key={item} active={engine === item} count={count} disabled={disabled} onClick={() => setEngine(item)}>
                    {item}
                  </CompactTextPill>
                );
              })}
            </CatalogFilterColumn>
            <CatalogFilterColumn label="Цена под ключ" hint="USD, ориентир">
              {PRICE_FILTERS.map((item) => {
                const count = priceCounts[item];
                const disabled = item !== "Все" && count === 0;
                return (
                  <CompactTextPill key={item} active={priceTier === item} count={count} disabled={disabled} onClick={() => setPriceTier(item)}>
                    {PRICE_FILTER_SHORT[item]}
                  </CompactTextPill>
                );
              })}
            </CatalogFilterColumn>
          </div>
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
              className={getFeaturedCarCardClass(
                c.featured,
                "group cursor-pointer bg-card border border-border rounded-3xl overflow-hidden hover:shadow-card hover:-translate-y-1 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2",
              )}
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
                {c.featured ? (
                  <div className="absolute bottom-3 left-3 rounded-full bg-background/90 px-3 py-1 text-xs font-bold text-accent shadow-soft backdrop-blur-sm">
                    Выбор PKMOTORS
                  </div>
                ) : null}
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

                <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground mb-4 sm:grid-cols-4">
                  <Stat icon={Gauge}>{(c.mileage / 1000).toFixed(0)}k км</Stat>
                  <Stat icon={Fuel}>{c.engine}</Stat>
                  <Stat icon={Cog}>{c.drive ?? "—"}</Stat>
                  <Stat icon={MapPin}>{c.delivery}</Stat>
                </div>

                <div className="text-xs text-muted-foreground mb-4">
                  Средняя цена в Минске: <span className="font-semibold text-foreground">${c.priceAbroad.toLocaleString()}</span>
                </div>

                <div className="flex gap-2" onClick={(event) => event.stopPropagation()} onKeyDown={(event) => event.stopPropagation()}>
                  <Button asChild size="sm" variant="hero" className="flex-1">
                    <AnimatedLink to="/#contacts">Запросить</AnimatedLink>
                  </Button>
                  <Button asChild size="sm" variant="goldOutline" className="flex-1">
                    <AnimatedLink to="/calculator">Похожий расчет</AnimatedLink>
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

const CatalogFilterColumn = ({ label, hint, children }: { label: string; hint: string; children: ReactNode }) => (
  <div className="min-w-0">
    <div className="mb-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
      <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{label}</span>
      <span className="text-[10px] text-muted-foreground/90">{hint}</span>
    </div>
    <div className="flex flex-wrap gap-1.5">{children}</div>
  </div>
);

const pillBase =
  "inline-flex max-w-full items-center gap-1 rounded-lg border px-2 py-1 text-left text-xs font-medium transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-35";

const CompactCountryPill = ({
  active,
  count,
  country,
  disabled,
  onClick,
}: {
  active: boolean;
  count: number;
  country: CountryFilter;
  disabled?: boolean;
  onClick: () => void;
}) => (
  <button
    type="button"
    disabled={disabled}
    onClick={onClick}
    aria-pressed={active}
    aria-label={country === "Все" ? `Все направления, ${count} авто` : `${country}, ${count} авто`}
    className={cn(
      pillBase,
      active
        ? "border-accent bg-accent/12 text-foreground shadow-sm ring-1 ring-accent/30 hover:bg-accent/18"
        : "border-border/80 bg-secondary/40 text-foreground hover:border-accent/50 hover:bg-secondary/70 active:scale-[0.98]",
    )}
  >
    {country !== "Все" && (
      <span className="flex h-5 w-7 shrink-0 items-center justify-center overflow-hidden rounded bg-muted/80">
        <Flag country={country} className="h-3.5 w-5" />
      </span>
    )}
    <span className="truncate">{country === "Все" ? "Все" : country}</span>
    <span className={cn("shrink-0 tabular-nums", active ? "text-muted-foreground" : "text-muted-foreground/80")}>({count})</span>
  </button>
);

const CompactTextPill = ({
  active,
  count,
  disabled,
  onClick,
  children,
}: {
  active: boolean;
  count: number;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) => (
  <button
    type="button"
    disabled={disabled}
    onClick={onClick}
    aria-pressed={active}
    className={cn(
      pillBase,
      active
        ? "border-accent bg-accent/12 text-foreground shadow-sm ring-1 ring-accent/30 hover:bg-accent/18"
        : "border-border/80 bg-secondary/40 text-foreground hover:border-accent/50 hover:bg-secondary/70 active:scale-[0.98]",
    )}
  >
    <span className="truncate">{children}</span>
    <span className={cn("shrink-0 tabular-nums", active ? "text-muted-foreground" : "text-muted-foreground/80")}>({count})</span>
  </button>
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