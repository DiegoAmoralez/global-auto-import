import type { MouseEvent } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Calculator, MessageCircle, ShieldCheck, Truck, UserRoundCheck } from "lucide-react";
import { AnimatedLink } from "@/components/site/AnimatedLink";
import { Button } from "@/components/ui/button";
import defaultHeroImage from "@/assets/hero-showroom.webp";
import { useCms } from "@/lib/cms/useCms";
import { appHref, isRouterLinkTarget } from "@/lib/routes";
import { scrollToAnchorCentered } from "@/lib/scrollAnchor";

const badges = [
  { icon: ShieldCheck, label: "Проверка истории авто" },
  { icon: Truck, label: "Доставка под ключ" },
  { icon: Calculator, label: "Прозрачный расчет" },
  { icon: UserRoundCheck, label: "Персональный менеджер" },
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

  const before = headline.slice(0, idx).trimEnd();
  const match = headline.slice(idx, idx + highlight.length);
  const after = headline.slice(idx + highlight.length);
  const words = before.split(/\s+/).filter(Boolean);

  // Reference wrap: «Привезем автомобиль» / «с понятной» / «ценой до выкупа»
  if (words.length >= 4) {
    const line1 = words.slice(0, 2).join(" ");
    const line2 = words.slice(2, -1).join(" ");
    const line3Lead = words[words.length - 1];
    return (
      <>
        <span className="block">{line1}</span>
        <span className="block">{line2}</span>
        <span className="block">
          {line3Lead} <span className="text-accent">{match}</span>
          {after}
        </span>
      </>
    );
  }

  return (
    <>
      {before}{" "}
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
    <section
      id="home"
      className="relative isolate overflow-hidden bg-[#080808] pt-[5.75rem] sm:pt-[6.25rem] lg:min-h-[746px] lg:pt-[7rem]"
    >
      <img
        src={heroImage}
        alt={content.hero.imageAlt}
        className="absolute inset-0 h-full w-full object-cover object-[76%_center] sm:object-[72%_center] lg:object-[center_right]"
        width={1672}
        height={941}
        fetchPriority="high"
        decoding="async"
        onError={(event) => {
          if (event.currentTarget.dataset.fallbackApplied) return;
          event.currentTarget.dataset.fallbackApplied = "true";
          event.currentTarget.src = defaultHeroImage;
        }}
      />

      {/* Soft left + bottom veil only — keep cars readable on the right */}
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,8,8,0.92)_0%,rgba(8,8,8,0.72)_34%,rgba(8,8,8,0.28)_58%,rgba(8,8,8,0.18)_78%,rgba(8,8,8,0.45)_100%)]"
      />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-t from-[#080808] via-[#080808]/70 to-transparent"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1352px] px-4 pb-8 pt-2 sm:px-8 sm:pb-10 lg:px-12 lg:pb-12 lg:pt-3">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: "easeOut" }}
          className="max-w-[620px]"
        >
          <div className="mb-5 inline-flex h-8 items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.06] px-3.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/90 backdrop-blur-md sm:mb-6 sm:px-4 sm:text-[11px]">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent shadow-[0_0_10px_hsl(var(--accent)/0.55)]" aria-hidden />
            {content.hero.eyebrow}
          </div>

          <h1 className="font-extrabold text-[2.15rem] leading-[1.02] tracking-[-0.035em] text-white sm:text-5xl lg:text-[3.75rem] xl:text-[4rem]">
            {renderHeadline(content.hero.headline)}
          </h1>

          <p className="mt-5 max-w-[580px] text-[0.98rem] leading-[1.3] text-white/80 sm:mt-6 sm:text-[1.15rem] lg:text-[1.2rem]">
            {content.hero.subhead}
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
            <Button
              asChild
              variant="hero"
              size="xl"
              className="h-14 rounded-full px-7 text-[0.95rem] shadow-gold transition-all duration-200 ease-out hover:-translate-y-0.5"
            >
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

            <Button
              asChild
              variant="darkOutline"
              size="xl"
              className="h-14 rounded-full border-white/55 px-7 text-[0.95rem] text-white transition-colors duration-200 ease-out hover:bg-white/10"
            >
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

        <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-[18px] lg:mt-12 lg:grid-cols-4 lg:gap-[27px] max-[380px]:grid-cols-1">
          {badges.map((badge, index) => (
            <motion.div
              key={badge.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.16 + index * 0.05, ease: "easeOut" }}
              className="relative flex min-h-[88px] items-center gap-3 overflow-hidden rounded-2xl border border-white/18 bg-[rgba(30,27,24,0.65)] px-3 py-3.5 backdrop-blur-[18px] sm:min-h-[100px] sm:gap-4 sm:px-4 sm:py-4"
            >
              <div className="pointer-events-none absolute inset-x-3 bottom-0 h-8 rounded-full bg-accent/25 blur-xl" aria-hidden />
              <badge.icon className="relative z-[1] h-8 w-8 shrink-0 text-accent sm:h-10 sm:w-10" strokeWidth={1.6} aria-hidden />
              <span className="relative z-[1] hidden h-10 w-px shrink-0 bg-white/20 sm:block" aria-hidden />
              <span className="relative z-[1] text-[0.82rem] font-medium leading-snug text-white sm:text-[0.95rem]">{badge.label}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
