import type { MouseEvent } from "react";
import { Button } from "@/components/ui/button";
import { MessageCircle, Phone, Sparkles } from "lucide-react";
import { useCms } from "@/lib/cms/useCms";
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

export const Manager = () => {
  const { content } = useCms();

  return (
    <section className="bg-background py-10 sm:py-12 lg:py-16">
      <div className="container">
        <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-5 shadow-card sm:p-8 lg:p-14">
          <div className="absolute -right-20 -top-20 h-64 w-64 bg-radial-gold opacity-60 sm:h-80 sm:w-80" />
          <div className="relative grid items-center gap-6 lg:grid-cols-[1.5fr,1fr] lg:gap-8">
            <div className="order-2 lg:order-1">
              <div className="mb-3 text-xs uppercase tracking-[0.3em] text-accent sm:mb-4">Поддержка</div>
              <h2 className="text-balance text-2xl font-bold sm:text-3xl lg:text-5xl">
                Персональный менеджер на каждом этапе
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:mt-5 sm:text-base lg:text-lg">
                Сопровождаем от первого расчёта до передачи авто: страна покупки, подбор лота, расходы и контроль
                доставки — в одном окне с менеджером.
              </p>
              <div className="mt-5 flex w-full flex-col gap-3 sm:mt-7 sm:max-w-2xl sm:flex-row sm:items-stretch sm:gap-4">
                <Button
                  asChild
                  variant="hero"
                  size="lg"
                  className="h-12 min-h-0 w-full flex-1 px-6 shadow-soft transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-gold active:scale-[0.98] sm:h-14 sm:px-8"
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
                  className="h-12 min-h-0 w-full flex-1 px-6 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] sm:h-14 sm:px-8"
                >
                  <a
                    href={content.siteSettings.phoneHref}
                    className="inline-flex w-full items-center justify-center gap-2 font-semibold"
                  >
                    <Phone className="h-5 w-5 shrink-0" aria-hidden />
                    Позвонить
                  </a>
                </Button>
              </div>
            </div>

            <div className="order-1 rounded-3xl bg-surface-dark p-5 text-on-dark sm:p-6 lg:order-2 lg:p-7">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-gold text-accent-foreground shadow-gold">
                  <Sparkles className="h-5 w-5" aria-hidden />
                </div>
                <div className="min-w-0">
                  <div className="font-semibold">Алексей Ким</div>
                  <div className="flex items-center gap-2 text-sm text-on-dark/60">
                    <span className="h-2 w-2 rounded-full bg-green-400" />
                    Онлайн сейчас
                  </div>
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm leading-relaxed text-on-dark/85">
                «Расскажите бюджет и марку — за 30 минут пришлём 3 варианта с расчётом под ключ и честной оценкой рисков.»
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
};

const Stat = ({ n, l }: { n: string; l: string }) => (
  <div className="rounded-xl border border-white/10 bg-white/5 py-2.5 sm:py-3">
    <div className="text-base font-bold text-accent sm:text-lg">{n}</div>
    <div className="text-[10px] text-on-dark/60 sm:text-xs">{l}</div>
  </div>
);
