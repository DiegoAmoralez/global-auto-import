import type { MouseEvent } from "react";
import { motion } from "framer-motion";
import { AnimatedLink } from "@/components/site/AnimatedLink";
import { Button } from "@/components/ui/button";
import { ShieldCheck, Truck, Calculator, UserCheck, ArrowRight } from "lucide-react";
import defaultHeroImage from "@/assets/hero.jpg";
import { useCms } from "@/lib/cms/useCms";
import { appHref, isRouterLinkTarget } from "@/lib/routes";
import { scrollToAnchorCentered } from "@/lib/scrollAnchor";

const badges = [
  { icon: ShieldCheck, label: "Проверка истории авто" },
  { icon: Truck, label: "Доставка под ключ" },
  { icon: Calculator, label: "Прозрачный расчет" },
  { icon: UserCheck, label: "Персональный менеджер" },
];

const resolveHeroImage = (image: string) => {
  const src = image.trim();
  if (!src || src.startsWith("/src/") || src.startsWith("blob:") || src.includes("localhost")) return defaultHeroImage;
  return src;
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
    <section id="home" className="relative min-h-[min(100dvh,920px)] overflow-hidden bg-surface-dark pt-20">
      <img
        src={heroImage}
        alt={content.hero.imageAlt}
        className="absolute inset-0 h-full w-full object-cover opacity-70"
        width={1920}
        height={1080}
        onError={(event) => {
          if (event.currentTarget.dataset.fallbackApplied) return;
          event.currentTarget.dataset.fallbackApplied = "true";
          event.currentTarget.src = defaultHeroImage;
        }}
      />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,0.92)_0%,rgba(0,0,0,0.74)_38%,rgba(0,0,0,0.35)_72%,rgba(0,0,0,0.62)_100%)]" />
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black via-black/65 to-transparent" />
      <div className="absolute left-0 top-24 h-80 w-80 rounded-full bg-accent/15 blur-3xl" />

      <div className="container relative z-10 pb-14 pt-12 lg:pt-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="max-w-3xl"
        >
          <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 backdrop-blur-md rounded-full px-4 py-2 text-on-dark/80 text-xs uppercase tracking-[0.25em] mb-8">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent shadow-[0_0_10px_hsl(var(--accent)/0.45)]" />
            {content.hero.eyebrow}
          </div>

          <h1 className="text-on-dark text-4xl sm:text-5xl lg:text-7xl font-bold leading-[1.05] text-balance">
            {content.hero.headline}
          </h1>

          <p className="mt-6 text-lg lg:text-xl text-on-dark/75 max-w-2xl text-balance">
            {content.hero.subhead}
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Button asChild variant="hero" size="xl">
              {isRouterLinkTarget(primaryHref) ? (
                <AnimatedLink to={primaryHref} className="inline-flex items-center gap-2">
                  {content.hero.primaryCta.label} <ArrowRight className="h-5 w-5" aria-hidden />
                </AnimatedLink>
              ) : (
                <a href={primaryHref} className="inline-flex items-center gap-2">
                  {content.hero.primaryCta.label} <ArrowRight className="h-5 w-5" aria-hidden />
                </a>
              )}
            </Button>
            <Button asChild variant="darkOutline" size="xl">
              {isRouterLinkTarget(secondaryHref) ? (
                <AnimatedLink to={secondaryHref}>{content.hero.secondaryCta.label}</AnimatedLink>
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
                  {content.hero.secondaryCta.label}
                </a>
              )}
            </Button>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {badges.map((b, i) => (
              <motion.div
                key={b.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.16 + i * 0.06, ease: "easeOut" }}
                className="flex items-center gap-3 bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl p-4"
              >
                <div className="w-10 h-10 rounded-xl bg-accent/15 text-accent flex items-center justify-center">
                  <b.icon className="w-5 h-5" />
                </div>
                <span className="text-on-dark/85 text-sm font-medium">{b.label}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};