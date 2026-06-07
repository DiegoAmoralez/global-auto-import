import { useEffect, useState, type ReactNode } from "react";
import { Navigate, useParams } from "react-router-dom";
import { AnimatedLink } from "@/components/site/AnimatedLink";
import { motion } from "framer-motion";
import { FileCheck, Fuel, Gauge, MapPin, Sparkles, Timer, Cog, type LucideIcon } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { ChatWidget } from "@/components/site/ChatWidget";
import { CarPhotoCarousel } from "@/components/site/CarPhotoCarousel";
import { CarPhotoLightboxDialog } from "@/components/site/CarPhotoLightboxDialog";
import { Button } from "@/components/ui/button";
import { useCms } from "@/lib/cms/useCms";
import { getFeaturedCarCardClass } from "@/lib/cms/carListingUi";
import { type CarCountry } from "@/lib/cms/types";
const regionBySlug = { korea: "Корея", china: "Китай", usa: "США", europe: "Европа", uae: "ОАЭ" } as const;

const COUNTRY_FLAG_CODE: Record<CarCountry, string> = {
  Корея: "kr",
  Китай: "cn",
  США: "us",
  Европа: "eu",
  ОАЭ: "ae",
};

const BENEFIT_ICONS: LucideIcon[] = [FileCheck, Sparkles, Timer];

const Region = () => {
  const { slug } = useParams();
  const { content } = useCms();
  const [photoLightbox, setPhotoLightbox] = useState<{ photos: string[]; title: string } | null>(null);
  const countryName = slug ? regionBySlug[slug as keyof typeof regionBySlug] : undefined;

  useEffect(() => {
    if (!countryName || !slug) return;
    const region = content.countries.find((item) => item.id === slug);
    document.title = `${region?.name ?? countryName} — PKMOTORS`;
  }, [content.countries, countryName, slug]);

  if (!countryName) return <Navigate to="/" replace />;

  const country = content.countries.find((item) => item.id === slug);
  const flagCode = COUNTRY_FLAG_CODE[countryName];
  const cars = content.cars.filter((car) => car.published && car.country === countryName).sort((a, b) => a.sortOrder - b.sortOrder);
  const benefits = country?.benefits ?? [];

  const handlePhotoLightboxOpenChange = (open: boolean) => {
    if (!open) setPhotoLightbox(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <section className="relative isolate overflow-hidden bg-surface-dark pt-20 text-on-dark">
          <img
            src={country?.image ?? content.hero.image}
            alt={country?.name ?? countryName}
            width={1920}
            height={1080}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            className="absolute inset-0 h-full w-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/70 to-black/30" />
          <div className="container relative z-10 pb-8 pt-0 lg:pb-10 lg:pt-2">
            <div className="max-w-3xl">
              <h1 className="flex flex-wrap items-center gap-3 text-balance text-4xl font-bold leading-tight lg:text-6xl">
                <span>{country?.name}</span>
                <img
                  src={`https://flagcdn.com/${flagCode}.svg`}
                  alt=""
                  width={56}
                  height={40}
                  className="h-7 w-10 shrink-0 rounded-[4px] object-cover shadow-sm lg:h-10 lg:w-14"
                  aria-hidden
                />
              </h1>
              <p className="mt-6 max-w-2xl text-lg text-on-dark/75">{country?.description}</p>
              {country?.brands && country.brands.length > 0 && (
                <div className="mt-6 space-y-3">
                  <div className="flex flex-wrap gap-2">
                    {country.brands.map((brand) => (
                      <span key={brand} className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-on-dark/90">
                        {brand}
                      </span>
                    ))}
                  </div>
                  <p className="text-sm leading-relaxed text-on-dark/65">И многие другие бренды — по году, комплектации и площадке.</p>
                </div>
              )}
              <div className="mt-10 flex w-full max-w-2xl flex-col gap-4 sm:flex-row sm:items-stretch">
                <Button
                  asChild
                  variant="hero"
                  size="lg"
                  className="h-14 min-h-0 w-full min-w-0 flex-1 px-8 shadow-soft transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-gold sm:min-w-[14rem] active:scale-[0.98] active:duration-150 active:ease-in"
                >
                  <AnimatedLink to="/cars" className="inline-flex w-full items-center justify-center font-semibold">
                    Все направления
                  </AnimatedLink>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="h-14 min-h-0 w-full min-w-0 flex-1 border-white/25 bg-white/5 px-8 text-on-dark backdrop-blur-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:bg-white/10 hover:text-on-dark hover:shadow-md sm:min-w-[14rem] active:scale-[0.98] active:duration-150 active:ease-in"
                >
                  <AnimatedLink to="/#contacts" className="inline-flex w-full items-center justify-center font-semibold">
                    Написать менеджеру
                  </AnimatedLink>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-border bg-secondary/30 py-12 lg:py-16">
          <div className="container">
            <div className="mb-8 max-w-2xl">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.28em] text-accent">Почему этот рынок</p>
              <h2 className="text-balance text-3xl font-bold lg:text-5xl">Где вы выигрываете</h2>
              <p className="mt-4 text-lg text-muted-foreground">{country?.benefitsIntro}</p>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {benefits.length === 0 ? (
                <p className="text-muted-foreground md:col-span-3">Добавьте блок «Почему этот рынок» в CMS — расскажите клиенту, за что он платит.</p>
              ) : (
                benefits.map((benefit, index) => {
                  const Icon = BENEFIT_ICONS[index % BENEFIT_ICONS.length];
                  return (
                    <motion.article
                      key={`${benefit.title}-${index}`}
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.22, ease: "easeOut", delay: index * 0.04 }}
                      className="rounded-3xl border border-border bg-card p-6 shadow-soft transition-all duration-200 hover:-translate-y-1 hover:shadow-card"
                    >
                      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-accent/15 text-accent">
                        <Icon className="h-5 w-5" aria-hidden />
                      </div>
                      <h3 className="text-lg font-bold">{benefit.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{benefit.text}</p>
                    </motion.article>
                  );
                })
              )}
            </div>
          </div>
        </section>

        <section id="catalog" className="py-12 lg:py-16">
          <div className="container">
            <div className="mb-7 flex flex-col gap-5 lg:flex-row lg:flex-wrap lg:items-end lg:justify-between">
              <div>
                <h2 className="text-3xl font-bold lg:text-5xl">Каталог по этой стране</h2>
                <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">{country?.catalogIntro}</p>
              </div>
              <Button
                asChild
                variant="goldOutline"
                size="lg"
                className="h-13 w-full shrink-0 px-10 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-md lg:w-auto lg:min-w-[280px] active:scale-[0.98] active:duration-150 active:ease-in"
              >
                <AnimatedLink to="/cars" className="inline-flex w-full items-center justify-center font-semibold lg:w-auto">
                  Открыть полный каталог
                </AnimatedLink>
              </Button>
            </div>

            {cars.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-border bg-secondary/20 p-10 text-center">
                <p className="text-lg font-semibold">Сейчас нет примеров по этому направлению</p>
                <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                  Это не значит, что мы не можем помочь. Оставьте заявку — подберём авто под ваш бюджет и пришлём расчёт.
                </p>
                <Button asChild className="mt-6" variant="hero">
                  <AnimatedLink to="/#contacts">Оставить заявку</AnimatedLink>
                </Button>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {cars.map((car, index) => (
                  <motion.article
                    key={car.id}
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.22, ease: "easeOut", delay: index * 0.03 }}
                    className={getFeaturedCarCardClass(
                      car.featured,
                      "group cursor-pointer overflow-hidden rounded-3xl border border-border bg-card shadow-soft transition-all duration-200 hover:-translate-y-1 hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2",
                    )}
                    tabIndex={0}
                    onClick={() => setPhotoLightbox({ photos: [car.image, ...(car.images ?? [])], title: `${car.title} ${car.year}` })}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        setPhotoLightbox({ photos: [car.image, ...(car.images ?? [])], title: `${car.title} ${car.year}` });
                      }
                    }}
                    aria-label={`${car.title}: открыть фото`}
                  >
                    <CarPhotoCarousel photos={[car.image, ...(car.images ?? [])]} alt={car.title}>
                      <div className="absolute left-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-background/90 shadow-soft backdrop-blur-md">
                        <img src={`https://flagcdn.com/${flagCode}.svg`} alt="" width={28} height={20} className="h-5 w-7 rounded-[3px] object-cover shadow-sm" aria-hidden />
                      </div>
                      <div className="absolute right-3 top-3 rounded-full bg-gradient-gold px-3 py-1.5 text-xs font-bold text-accent-foreground">
                        {car.condition ?? (car.mileage > 0 ? "С пробегом" : "Новый")}
                      </div>
                      {car.featured ? (
                        <div className="absolute bottom-3 left-3 rounded-full bg-background/90 px-3 py-1 text-xs font-bold text-accent shadow-soft backdrop-blur-sm">
                          Выбор PKMOTORS
                        </div>
                      ) : null}
                    </CarPhotoCarousel>
                    <div className="p-6">
                      <div className="mb-4 flex justify-between gap-3">
                        <div>
                          <h3 className="text-xl font-bold">{car.title}</h3>
                          <p className="text-sm text-muted-foreground">{car.year} год · {car.engine}</p>
                        </div>
                        <div className="text-right">
                          <div className="text-xs text-muted-foreground">под ключ</div>
                          <div className="text-2xl font-bold text-accent">${car.turnkey.toLocaleString()}</div>
                        </div>
                      </div>
                      <div className="mb-4 grid grid-cols-2 gap-2 text-xs text-muted-foreground sm:grid-cols-4">
                        <Stat icon={Gauge}>{(car.mileage / 1000).toFixed(0)}k км</Stat>
                        <Stat icon={Fuel}>{car.engine}</Stat>
                        <Stat icon={Cog}>{car.drive ?? "—"}</Stat>
                        <Stat icon={MapPin}>{car.delivery}</Stat>
                      </div>
                      <p className="mb-4 text-xs text-muted-foreground">
                        Средняя цена в Минске: <span className="font-semibold text-foreground">${car.priceAbroad.toLocaleString()}</span>
                      </p>
                      <div className="flex gap-2" onClick={(event) => event.stopPropagation()} onKeyDown={(event) => event.stopPropagation()}>
                        <Button
                          asChild
                          size="sm"
                          variant="hero"
                          className="min-h-10 flex-1 transition-all duration-300 ease-out hover:-translate-y-0.5 active:scale-[0.98] active:duration-150 active:ease-in"
                        >
                          <AnimatedLink to="/#contacts" className="inline-flex w-full justify-center font-semibold">
                            Запросить
                          </AnimatedLink>
                        </Button>
                        <Button
                          asChild
                          size="sm"
                          variant="goldOutline"
                          className="min-h-10 flex-1 transition-all duration-300 ease-out hover:-translate-y-0.5 active:scale-[0.98] active:duration-150 active:ease-in"
                        >
                          <AnimatedLink to="/calculator" className="inline-flex w-full justify-center font-semibold">
                            Расчет
                          </AnimatedLink>
                        </Button>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
      <ChatWidget />
      <CarPhotoLightboxDialog
        open={photoLightbox !== null}
        onOpenChange={handlePhotoLightboxOpenChange}
        photos={photoLightbox?.photos ?? []}
        title={photoLightbox?.title ?? ""}
      />
    </div>
  );
};

const Stat = ({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) => (
  <div className="flex items-center gap-1.5 rounded-lg bg-secondary px-2 py-1.5">
    <Icon className="h-3.5 w-3.5 shrink-0" />
    <span className="truncate">{children}</span>
  </div>
);

export default Region;
