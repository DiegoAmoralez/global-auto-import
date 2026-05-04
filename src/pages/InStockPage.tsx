import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { AnimatedLink } from "@/components/site/AnimatedLink";
import { motion } from "framer-motion";
import { Fuel, Gauge, MapPin, ShieldCheck, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CarPhotoCarousel } from "@/components/site/CarPhotoCarousel";
import { CarPhotoLightboxDialog } from "@/components/site/CarPhotoLightboxDialog";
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
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingStep, setBookingStep] = useState<"form" | "success">("form");
  const [selectedCarTitle, setSelectedCarTitle] = useState("");
  const [bookingName, setBookingName] = useState("");
  const [bookingPhone, setBookingPhone] = useState("");
  const [photoLightbox, setPhotoLightbox] = useState<{ photos: string[]; title: string } | null>(null);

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

  const handleOpenBooking = (title: string) => {
    setSelectedCarTitle(title);
    setBookingStep("form");
    setBookingOpen(true);
  };

  const handleBookingOpenChange = (open: boolean) => {
    setBookingOpen(open);
    if (!open) {
      window.setTimeout(() => {
        setBookingStep("form");
        setSelectedCarTitle("");
        setBookingName("");
        setBookingPhone("");
      }, 200);
    }
  };

  const handleBookingSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!bookingName.trim() || !bookingPhone.trim()) return;
    setBookingStep("success");
  };

  const handlePhotoLightboxOpenChange = (open: boolean) => {
    if (!open) setPhotoLightbox(null);
  };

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
                  <AnimatedLink to="/#contacts">Оставить заявку</AnimatedLink>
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
                    className="group cursor-pointer overflow-hidden rounded-3xl border border-border bg-card shadow-soft transition-all duration-200 hover:-translate-y-1 hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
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
                    <CarPhotoCarousel photos={[car.image, ...(car.images ?? [])]} alt={`${car.title} ${car.year}`}>
                      <div className="absolute left-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-background/90 shadow-soft backdrop-blur-md">
                        <Flag country={car.country} />
                      </div>
                      <div className="absolute right-3 top-3 rounded-full bg-gradient-gold px-3 py-1.5 text-xs font-bold text-accent-foreground">
                        {car.condition ?? (car.mileage > 0 ? "С пробегом" : "Новый")}
                      </div>
                    </CarPhotoCarousel>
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
                      <Button
                        type="button"
                        size="sm"
                        variant="hero"
                        className="w-full"
                        onClick={(event) => {
                          event.stopPropagation();
                          handleOpenBooking(car.title);
                        }}
                      >
                        Забронировать
                      </Button>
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
      <Dialog open={bookingOpen} onOpenChange={handleBookingOpenChange}>
        <DialogContent className="overflow-hidden rounded-3xl border-border p-0 shadow-card sm:max-w-md">
          {bookingStep === "form" ? (
            <>
              <DialogHeader className="space-y-2 border-b border-border bg-secondary/30 px-6 py-5 text-left">
                <DialogTitle className="text-xl font-bold tracking-tight">Забронировать авто</DialogTitle>
                <DialogDescription className="text-left text-muted-foreground">
                  {selectedCarTitle ? `Оставьте контакты — менеджер свяжется по ${selectedCarTitle}.` : "Оставьте контакты — менеджер свяжется с вами."}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleBookingSubmit} className="space-y-4 px-6 py-5">
                <div className="space-y-2">
                  <Label htmlFor="booking-name">Имя</Label>
                  <Input
                    id="booking-name"
                    value={bookingName}
                    onChange={(event) => setBookingName(event.target.value)}
                    placeholder="Как к вам обращаться"
                    autoComplete="name"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="booking-phone">Телефон</Label>
                  <Input
                    id="booking-phone"
                    type="tel"
                    value={bookingPhone}
                    onChange={(event) => setBookingPhone(event.target.value)}
                    placeholder="+375 ..."
                    autoComplete="tel"
                    required
                  />
                </div>
                <Button type="submit" variant="hero" size="lg" className="w-full">
                  Отправить заявку
                </Button>
              </form>
            </>
          ) : (
            <div className="px-6 py-10 text-center">
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-accent/15 text-accent">
                <ShieldCheck className="h-7 w-7" aria-hidden />
              </div>
              <DialogTitle className="text-2xl font-bold">Заявка принята</DialogTitle>
              <DialogDescription className="mx-auto mt-3 max-w-xs text-muted-foreground">
                Менеджер свяжется с вами и уточнит детали бронирования.
              </DialogDescription>
              <Button type="button" variant="secondary" className="mt-6" onClick={() => handleBookingOpenChange(false)}>
                Закрыть
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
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
