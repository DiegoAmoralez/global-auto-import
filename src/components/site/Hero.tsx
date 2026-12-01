import type { MouseEvent } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Calculator, MessageCircle, ShieldCheck, Truck, UserRound } from "lucide-react";
import { AnimatedLink } from "@/components/site/AnimatedLink";
import { Button } from "@/components/ui/button";
import defaultHeroImage from "@/assets/hero.jpg";
import { useCms } from "@/lib/cms/useCms";
import { appHref, isRouterLinkTarget } from "@/lib/routes";
import { scrollToAnchorCentered } from "@/lib/scrollAnchor";

const badges = [
  { icon: ShieldCheck, lines: ["Проверка", "истории авто"] },
  { icon: Truck, lines: ["Доставка", "под ключ"] },
  { icon: Calculator, lines: ["Прозрачный", "расчет"] },
  { icon: UserRound, lines: ["Персональный", "менеджер"] },
];

const resolveHeroImage = (image: string) => {
  const src = image.trim();
  if (!src || src.startsWith("/src/") || src.startsWith("blob:") || src.includes("localhost")) return defaultHeroImage;
  return src;
};

const renderHeadline = (headline: string) => {
  const highlight = "до выкупа";
  const idx = headline.toLowerCase().lastIndexOf(highlight);
  if (idx < 0) return headline;

  const before = headline.slice(0, idx);
  const match = headline.slice(idx, idx + highlight.length);
  const after = headline.slice(idx + highlight.length);

  return (
    <>
      {before}
      <span className="text-accent">{match}</span>
      {after}
    </>
  );
};

export const Hero = () => {
  const { content } = useCms();
  const primaryHref = appHref(content.hero.primaryCta.href);
  const secondaryHref = appHref(content.hero.secondaryCta.href);
  const heroImage = resolveHeroImage(content.hero.image);

  const handleInPageHashClick = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    const hash = href.startsWith("/#") ? href.slice(2) : href.startsWith("#") ? href.slice(1) : "";
    if (!hash) return;
    event.preventDefault();
    if (!scrollToAnchorCentered(hash, "smooth")) return;
    window.history.pushState(null, "", `/#${hash}`);
  };

  return (
    <section id="home" className="relative min-h-[min(100svh,920px)] overflow-hidden bg-[#121212] pt-[4.75rem] sm:pt-24">
      <img
        src={heroImage}
        alt={content.hero.imageAlt}
        className="absolute inset-0 h-full w-full object-cover object-[68%_center] sm:object-center"
        width={1920}
        height={1080}
        onError={(event) => {
          if (event.currentTarget.dataset.fallbackApplied) return;
          event.currentTarget.dataset.fallbackApplied = "true";
          event.currentTarget.src = defaultHeroImage;
        }}
      />
      <div className="absolute inset-0 bg-[linear-gradient(105deg,rgba(10,10,10,0.94)_0%,rgba(12,12,12,0.78)_36%,rgba(12,12,12,0.42)_62%,rgba(12,12,12,0.55)_100%)]" />
      <div className="absolute inset-x-0 bottom-0 h-[42%] bg-gradient-to-t from-black via-black/55 to-transparent" />
      <div className="absolute inset-y-0 left-0 w-[55%] bg-gradient-to-r from-black/55 via-black/20 to-transparent" />

      <div className="container relative z-10 flex min-h-[calc(min(100svh,920px)-4.75rem)] flex-col justify-center pb-10 pt-4 sm:min-h-[calc(min(100svh,920px)-6rem)] sm:pb-14 sm:pt-6 lg:pb-16">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="max-w-3xl"
        >
          <div className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-accent/45 bg-black/35 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-white/90 backdrop-blur-md sm:mb-7 sm:text-[11px]">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent shadow-[0_0_10px_hsl(var(--accent)/0.55)]" />
            {content.hero.eyebrow}
          </div>

          <h1 className="max-w-[16ch] text-balance text-[2.05rem] font-bold leading-[1.08] tracking-[-0.03em] text-white sm:max-w-none sm:text-5xl lg:text-[4.15rem] lg:leading-[1.05]">
            {renderHeadline(content.hero.headline)}
          </h1>

          <p className="mt-5 max-w-xl text-balance text-[0.98rem] leading-relaxed text-white/85 sm:mt-6 sm:text-lg lg:text-[1.2rem] lg:text-white/80">
            {content.hero.subhead}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
            <Button asChild variant="hero" size="xl" className="h-12 px-7 text-[0.95rem] sm:h-14 sm:px-8">
              {isRouterLinkTarget(primaryHref) ? (
                <AnimatedLink to={primaryHref}>
                  {content.hero.primaryCta.label}
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </AnimatedLink>
              ) : (
                <a href={primaryHref}>
                  {content.hero.primaryCta.label}
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </a>
              )}
            </Button>
            <Button asChild variant="darkOutline" size="xl" className="h-12 border-white/35 px-7 text-[0.95rem] text-white hover:bg-white/10 sm:h-14 sm:px-8">
              {isRouterLinkTarget(secondaryHref) ? (
                <AnimatedLink to={secondaryHref}>
                  <MessageCircle className="h-4 w-4" aria-hidden />
                  {content.hero.secondaryCta.label}
                </AnimatedLink>
              ) : (
                <a
                  href={secondaryHref}
                  onClick={(event) => {
                    if (secondaryHref.startsWith("/#")) {
                      handleInPageHashClick(event, secondaryHref);
                      return;
                    }
                    if (secondaryHref.startsWith("#")) {
                      event.preventDefault();
                      if (!scrollToAnchorCentered(secondaryHref, "smooth")) return;
                      window.history.pushState(null, "", secondaryHref);
                    }
                  }}
                >
                  <MessageCircle className="h-4 w-4" aria-hidden />
                  {content.hero.secondaryCta.label}
                </a>
              )}
            </Button>
          </div>
        </motion.div>

        <div className="mt-10 grid grid-cols-1 gap-3 sm:mt-12 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4 lg:gap-4">
          {badges.map((b, i) => (
            <motion.div
              key={b.lines.join("-")}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.18 + i * 0.05, ease: "easeOut" }}
              className="flex items-center gap-3.5 rounded-2xl border border-white/12 bg-white/[0.06] px-4 py-4 shadow-[0_10px_40px_-20px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:px-5"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent">
                <b.icon className="h-5 w-5" aria-hidden />
              </div>
              <span className="text-[0.92rem] font-medium leading-snug text-white/90">
                {b.lines[0]}
                <br className="hidden sm:block lg:hidden xl:block" />
                <span className="sm:hidden lg:inline xl:hidden"> </span>
                {b.lines[1]}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
