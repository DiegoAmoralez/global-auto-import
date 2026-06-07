import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { AnimatedLink } from "@/components/site/AnimatedLink";
import { motion } from "framer-motion";
import { Fuel, Gauge, MapPin, Cog, CheckCircle2, Lock, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { LeadContactFormFields } from "@/components/site/LeadContactFormFields";
import { CarPhotoCarousel } from "@/components/site/CarPhotoCarousel";
import { CarPhotoLightboxDialog } from "@/components/site/CarPhotoLightboxDialog";
import { ChatWidget } from "@/components/site/ChatWidget";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { useCms } from "@/lib/cms/useCms";
import { getFeaturedCarCardClass } from "@/lib/cms/carListingUi";
import { useToast } from "@/hooks/use-toast";
import { LeadSubmitError, submitLead } from "@/lib/leads/submitLead";
import { detectPhoneCountryId, formatFullPhone, isValidLocalPhone } from "@/lib/phoneCountries";
import { type CarCountry } from "@/lib/cms/types";
import { cn } from "@/lib/utils";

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
  const [bookingEmail, setBookingEmail] = useState("");
  const [bookingPhoneCountryId, setBookingPhoneCountryId] = useState(detectPhoneCountryId);
  const [bookingPhoneLocal, setBookingPhoneLocal] = useState("");
  const [bookingMessenger, setBookingMessenger] = useState("");
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const { toast } = useToast();
  const [photoLightbox, setPhotoLightbox] = useState<{ photos: string[]; title: string } | null>(null);

  useEffect(() => {
    document.title = "Авто в наличии — PKMOTORS";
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
        setBookingEmail("");
        setBookingPhoneCountryId(detectPhoneCountryId());
        setBookingPhoneLocal("");
        setBookingMessenger("");
      }, 200);
    }
  };

  const handleBookingSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = bookingName.trim();
    const email = bookingEmail.trim();
    if (!name || !email || !isValidLocalPhone(bookingPhoneLocal)) return;

    setBookingSubmitting(true);
    try {
      await submitLead({
        source: "in_stock_booking",
        contact: {
          name,
          email,
          phone: formatFullPhone(bookingPhoneCountryId, bookingPhoneLocal),
          messenger: bookingMessenger.trim() || undefined,
        },
        context: {
          Автомобиль: selectedCarTitle || "—",
        },
      });
      setBookingStep("success");
    } catch (error: unknown) {
      toast({
        title: "Заявка не отправлена",
        description: error instanceof LeadSubmitError ? error.message : "Попробуйте ещё раз или напишите в мессенджер.",
        variant: "destructive",
      });
    } finally {
      setBookingSubmitting(false);
    }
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
                <h2 className="text-2xl font-bold">Сейчас нет авто в наличии</h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                  Оставьте заявку — подберём машину под ваш запрос и свяжемся с вами.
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
                    className={getFeaturedCarCardClass(
                      car.featured,
                      cn(
                        "group cursor-pointer overflow-hidden rounded-3xl border border-border bg-card shadow-soft transition-all duration-200 hover:-translate-y-1 hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2",
                        car.booked && "border-amber-500/40 bg-secondary/20",
                      ),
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
                    {car.featured ? (
                      <div className="bg-gradient-gold px-4 py-2 text-center text-xs font-bold uppercase tracking-[0.16em] text-accent-foreground">
                        Выбор PKMOTORS
                      </div>
                    ) : null}
                    <CarPhotoCarousel photos={[car.image, ...(car.images ?? [])]} alt={`${car.title} ${car.year}`}>
                      <div className="absolute left-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-background/90 shadow-soft backdrop-blur-md">
                        <Flag country={car.country} />
                      </div>
                      <div className="absolute right-3 top-3 rounded-full bg-gradient-gold px-3 py-1.5 text-xs font-bold text-accent-foreground">
                        {car.condition ?? (car.mileage > 0 ? "С пробегом" : "Новый")}
                      </div>
                    </CarPhotoCarousel>
                    {car.booked ? (
                      <div className="flex items-center justify-center gap-1.5 border-b border-amber-500/20 bg-amber-500/10 px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-amber-800 dark:text-amber-300">
                        <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden />
                        Забронировано
                      </div>
                    ) : null}
                    <div className="p-6">
                      <div className="mb-4 flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-xl font-bold">{car.title}</h3>
                          <div className="text-sm text-muted-foreground">{car.year} год · {car.country}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-accent">${car.turnkey.toLocaleString()}</div>
                        </div>
                      </div>
                      <div className="mb-4 grid grid-cols-2 gap-2 text-xs text-muted-foreground sm:grid-cols-4">
                        <Stat icon={Gauge}>{car.mileage > 0 ? `${(car.mileage / 1000).toFixed(0)}k км` : "0 км"}</Stat>
                        <Stat icon={Fuel}>{car.engine}</Stat>
                        <Stat icon={Cog}>{car.drive ?? "—"}</Stat>
                        <Stat icon={MapPin}>{car.delivery}</Stat>
                      </div>
                      <Button
                        type="button"
                        size={car.featured || car.booked ? "sm" : "default"}
                        variant={car.booked ? "secondary" : "hero"}
                        disabled={car.booked}
                        className={cn(
                          "w-full transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.98]",
                          !car.featured && !car.booked && "h-auto min-h-12 rounded-2xl text-base font-semibold shadow-gold",
                        )}
                        onClick={(event) => {
                          event.stopPropagation();
                          if (car.booked) return;
                          handleOpenBooking(car.title);
                        }}
                      >
                        {car.booked ? "Забронировано" : "Забронировать"}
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
        <DialogContent className="gap-0 overflow-hidden rounded-3xl border-border p-0 shadow-card sm:max-w-md">
          {bookingStep === "form" ? (
            <>
              <DialogHeader className="space-y-2 border-b border-border bg-secondary/30 px-6 py-5 text-left">
                <DialogTitle className="text-xl font-bold tracking-tight">Зафиксировать авто за вами</DialogTitle>
                <DialogDescription className="text-left text-muted-foreground">
                  {selectedCarTitle
                    ? `Оставьте контакты — менеджер перезвонит в течение 15 минут, проверит ${selectedCarTitle} и закрепит машину без обязательств.`
                    : "Оставьте контакты — менеджер перезвонит в течение 15 минут и закрепит авто за вами без обязательств."}
                </DialogDescription>
              </DialogHeader>
              {selectedCarTitle ? (
                <div className="border-b border-border bg-accent/5 px-6 py-3 text-sm font-semibold text-foreground">
                  {selectedCarTitle}
                </div>
              ) : null}
              <form onSubmit={handleBookingSubmit} className="space-y-4 px-6 py-5">
                <LeadContactFormFields
                  idPrefix="booking"
                  name={bookingName}
                  email={bookingEmail}
                  phoneCountryId={bookingPhoneCountryId}
                  phoneLocal={bookingPhoneLocal}
                  messenger={bookingMessenger}
                  onNameChange={setBookingName}
                  onEmailChange={setBookingEmail}
                  onPhoneCountryChange={setBookingPhoneCountryId}
                  onPhoneLocalChange={setBookingPhoneLocal}
                  onMessengerChange={setBookingMessenger}
                />
                <DialogFooter className="flex-col gap-2 pt-2 sm:flex-col sm:space-x-0">
                  <Button
                    type="submit"
                    variant="hero"
                    disabled={bookingSubmitting}
                    className="h-auto min-h-12 w-full rounded-2xl text-base font-semibold shadow-gold transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
                  >
                    {bookingSubmitting ? "Отправка…" : "Отправить заявку"}
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    className="w-full rounded-full transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
                    onClick={() => handleBookingOpenChange(false)}
                  >
                    Отмена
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
                  {selectedCarTitle
                    ? `Менеджер свяжется с вами в ближайшее время и подтвердит бронирование ${selectedCarTitle}.`
                    : "Менеджер свяжется с вами в ближайшее время и подтвердит бронирование."}
                </DialogDescription>
              </DialogHeader>
              <DialogFooter className="mt-6 justify-center sm:justify-center">
                <Button
                  type="button"
                  variant="hero"
                  className="h-auto min-h-12 w-full rounded-2xl px-8 text-base font-semibold transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.98] sm:w-auto sm:min-w-[12rem]"
                  onClick={() => handleBookingOpenChange(false)}
                >
                  Понятно
                </Button>
              </DialogFooter>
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
