import { useEffect, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Fuel, Gauge, MapPin, ShieldCheck, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChatWidget } from "@/components/site/ChatWidget";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { useCms } from "@/lib/cms/useCms";
import { type CarCountry } from "@/lib/cms/types";

const COUNTRY_FLAGS: Record<CarCountry, string> = {
  Корея: "kr",
  Китай: "cn",
  США: "us",
  Европа: "eu",
  ОАЭ: "ae",
};

const InStockPage = () => {
  const { content } = useCms();
  const heading = content.sectionHeadings.inventory;
  const cars = [...content.inventoryCars].filter((car) => car.published).sort((a, b) => a.sortOrder - b.sortOrder);

  useEffect(() => {
    document.title = "Авто в наличии — PK Motors";
    const meta = document.querySelector('meta[name="description"]') || document.createElement("meta");
    meta.setAttribute("name", "description");
    meta.setAttribute(
      "content",
      "Авто в наличии и под быстрый резерв: новые автомобили и авто с пробегом из Кореи, Китая, США, Европы и ОАЭ.",
    );
    document.head.appendChild(meta);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <section className="relative overflow-hidden bg-surface-dark pb-12 pt-28 text-on-dark lg:pb-16 lg:pt-32">
          <div className="absolute -right-32 top-10 h-96 w-96 rounded-full bg-accent/15 blur-3xl" />
          <div className="container relative">
            <div className="max-w-3xl">
              <div className="mb-4 text-xs uppercase tracking-[0.3em] text-accent">{heading.kicker}</div>
              <h1 className="text-balance text-4xl font-bold lg:text-6xl">{heading.heading}</h1>
              <p className="mt-5 max-w-2xl text-lg text-on-dark/70">
                Машины, которые уже доступны для быстрого бронирования или идут ближайшей поставкой. Есть новые авто и авто с пробегом.
              </p>
            </div>
          </div>
        </section>

        <section className="py-12 lg:py-16">
          <div className="container">
            {cars.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-border bg-secondary/20 p-10 text-center">
                <h2 className="text-2xl font-bold">Авто в наличии пока не добавлены</h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                  Добавьте автомобили в CMS или оставьте заявку — менеджер подберет ближайшие варианты.
                </p>
                <Button asChild className="mt-6" variant="hero">
                  <Link to="/#contacts">Оставить заявку</Link>
                </Button>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {cars.map((car, index) => (
                  <motion.article
                    key={car.id}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-60px" }}
                    transition={{ duration: 0.28, ease: "easeOut", delay: index * 0.04 }}
                    className="group overflow-hidden rounded-3xl border border-border bg-card shadow-soft transition-all duration-200 hover:-translate-y-1 hover:shadow-card"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                      {car.image ? (
                        <img src={car.image} alt={`${car.title} ${car.year}`} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-sm text-muted-foreground">Нет фото</div>
                      )}
                      <div className="absolute left-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-background/90 shadow-soft backdrop-blur-md">
                        <Flag country={car.country} />
                      </div>
                      <div className="absolute right-3 top-3 rounded-full bg-gradient-gold px-3 py-1.5 text-xs font-bold text-accent-foreground">
                        {car.condition ?? (car.mileage > 0 ? "С пробегом" : "Новый")}
                      </div>
                    </div>
                    <div className="p-6">
                      <div className="mb-4 flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-xl font-bold">{car.title}</h3>
                          <div className="text-sm text-muted-foreground">{car.year} год · {car.country}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs text-muted-foreground">под ключ</div>
                          <div className="text-2xl font-bold text-accent">${car.turnkey.toLocaleString()}</div>
                        </div>
                      </div>
                      <div className="mb-4 grid grid-cols-3 gap-2 text-xs text-muted-foreground">
                        <Stat icon={Gauge}>{car.mileage > 0 ? `${(car.mileage / 1000).toFixed(0)}k км` : "0 км"}</Stat>
                        <Stat icon={Fuel}>{car.engine}</Stat>
                        <Stat icon={MapPin}>{car.delivery}</Stat>
                      </div>
                      <div className="mb-5 flex items-center gap-2 rounded-2xl border border-border bg-secondary/40 px-3 py-2 text-xs text-muted-foreground">
                        <ShieldCheck className="h-4 w-4 text-accent" aria-hidden />
                        Проверим документы и зафиксируем условия до оплаты.
                      </div>
                      <div className="flex gap-2">
                        <Button asChild size="sm" variant="hero" className="flex-1">
                          <Link to="/#contacts">Забронировать</Link>
                        </Button>
                        <Button asChild size="sm" variant="goldOutline" className="flex-1">
                          <Link to="/calculator">Расчет</Link>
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
    </div>
  );
};

const Flag = ({ country }: { country: CarCountry }) => (
  <img src={`https://flagcdn.com/${COUNTRY_FLAGS[country]}.svg`} alt="" width={28} height={20} className="h-5 w-7 rounded-[3px] object-cover shadow-sm" aria-hidden />
);

const Stat = ({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) => (
  <div className="flex items-center gap-1.5 rounded-lg bg-secondary px-2 py-1.5">
    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden />
    <span className="truncate">{children}</span>
  </div>
);

export default InStockPage;
