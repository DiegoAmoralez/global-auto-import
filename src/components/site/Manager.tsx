import type { MouseEvent } from "react";
import { Button } from "@/components/ui/button";
import { MessageCircle, Phone } from "lucide-react";
import { scrollToIdWithHeaderOffset } from "@/lib/scrollAnchor";

const handleScrollToRequestForm = (event: MouseEvent<HTMLAnchorElement>) => {
  event.preventDefault();
  if (!scrollToIdWithHeaderOffset("contact-request", "smooth")) {
    window.history.replaceState(null, "", "/#contact-request");
    return;
  }
  window.history.replaceState(null, "", "#contact-request");
  window.setTimeout(() => {
    document.querySelector<HTMLInputElement>("#contact-request input:not([type=hidden])")?.focus();
  }, 450);
};

export const Manager = () => (
  <section className="py-12 lg:py-16 bg-background">
    <div className="container">
      <div className="bg-card border border-border rounded-3xl p-8 lg:p-14 shadow-card relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-80 h-80 bg-radial-gold opacity-60" />
        <div className="relative grid lg:grid-cols-[1.5fr,1fr] gap-8 items-center">
          <div>
            <div className="text-accent text-xs uppercase tracking-[0.3em] mb-4">Поддержка</div>
            <h2 className="text-4xl lg:text-5xl font-bold text-balance">
              Персональный менеджер на каждом этапе
            </h2>
            <p className="mt-5 text-muted-foreground text-lg max-w-xl">
              Мы сопровождаем клиента от первого расчета до передачи автомобиля. Менеджер поможет
              выбрать страну покупки, подобрать авто, объяснить расходы и контролировать процесс
              доставки.
            </p>
            <div className="mt-7 flex w-full max-w-2xl flex-col gap-4 sm:flex-row sm:items-stretch">
              <Button
                asChild
                variant="hero"
                size="lg"
                className="h-14 min-h-0 w-full min-w-0 flex-1 px-8 shadow-soft transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-gold sm:min-w-[14rem] active:scale-[0.98] active:duration-150 active:ease-in"
              >
                <a
                  href="#contact-request"
                  onClick={handleScrollToRequestForm}
                  className="inline-flex w-full items-center justify-center gap-2 font-semibold"
                >
                  <MessageCircle className="h-5 w-5 shrink-0" aria-hidden />
                  Связаться с менеджером
                </a>
              </Button>
              <Button
                asChild
                variant="goldOutline"
                size="lg"
                className="h-14 min-h-0 w-full min-w-0 flex-1 px-8 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-md sm:min-w-[14rem] active:scale-[0.98] active:duration-150 active:ease-in"
              >
                <a href="tel:+77000000000" className="inline-flex w-full items-center justify-center gap-2 font-semibold">
                  <Phone className="h-5 w-5 shrink-0" aria-hidden />
                  Позвонить
                </a>
              </Button>
            </div>
          </div>

          <div className="bg-surface-dark text-on-dark rounded-3xl p-7">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-gradient-gold" />
              <div>
                <div className="font-semibold">Алексей Ким</div>
                <div className="text-on-dark/60 text-sm flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-green-400" /> Онлайн сейчас
                </div>
              </div>
            </div>
            <div className="text-on-dark/80 text-sm bg-white/5 rounded-2xl p-4 border border-white/10">
              «Расскажите о бюджете и желаемой марке — подберем 3 варианта с расчетом под ключ за 30 минут.»
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <Stat n="1200+" l="клиентов" />
              <Stat n="6 лет" l="на рынке" />
              <Stat n="98%" l="довольных" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
);

const Stat = ({ n, l }: { n: string; l: string }) => (
  <div className="bg-white/5 border border-white/10 rounded-xl py-3">
    <div className="text-accent font-bold text-lg">{n}</div>
    <div className="text-on-dark/60 text-xs">{l}</div>
  </div>
);