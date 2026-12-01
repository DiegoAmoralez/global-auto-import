import { useEffect, useState, type MouseEvent } from "react";
import { ArrowRight, ChevronDown, Menu, Phone, Send, X } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { AnimatedLink } from "@/components/site/AnimatedLink";
import logo from "@/assets/logo.jpg";
import { Button } from "@/components/ui/button";
import { useCms } from "@/lib/cms/useCms";
import { appHref, isRouterLinkTarget } from "@/lib/routes";
import { scrollToIdWithHeaderOffset } from "@/lib/scrollAnchor";
import { resolveTelegramHref } from "@/lib/cms/contactLinks";

const REGION_PAGE_PATHS: Record<string, string> = {
  korea: "/korea",
  china: "/china",
  usa: "/usa",
  europe: "/europe",
  uae: "/uae",
};

const HIDDEN_HEADER_ITEM_IDS = new Set(["cars", "contacts"]);

export const Header = () => {
  // Default to the light (black text) theme off the homepage so /calculator and friends
  // never flash white-on-white before the scroll effect runs.
  const [scrolled, setScrolled] = useState(() => typeof window !== "undefined" && window.location.pathname !== "/");
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { content } = useCms();
  const navItems = content.navigation
    .filter((item) => item.visible && item.id !== "home" && item.href !== "/" && !HIDDEN_HEADER_ITEM_IDS.has(item.id))
    .map((item) => {
      if (item.id === "cars") return { ...item, href: "/cars" };
      if (item.id === "inventory") return { ...item, href: "/in-stock" };
      if (item.id === "calculator") return { ...item, href: "/calculator" };
      const regionPath = REGION_PAGE_PATHS[item.id];
      if (regionPath) return { ...item, href: regionPath };
      return item;
    })
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const regionNavItems = navItems.filter((item) => item.id in REGION_PAGE_PATHS);
  const mainNavItems = navItems.filter((item) => !(item.id in REGION_PAGE_PATHS));
  const brandName = content.siteSettings.brandName.replace(/\s+/g, "");
  const headerCta = content.hero.primaryCta;
  const headerCtaHref = appHref(headerCta.href);
  const headerTelegramHref = resolveTelegramHref(content.siteSettings.telegramHref, content.siteSettings.telegram);
  const headerTelegramLabel = content.siteSettings.telegram.trim() || "Telegram";

  // Light surfaces (scrolled past hero, or any page without a dark hero) need black text.
  // A translucent dark bar over white washes out to ~gray and makes text-white unreadable.
  const onDarkHero = !scrolled;
  const brandTextClass = onDarkHero ? "text-white" : "text-black";
  const muteTextClass = onDarkHero ? "text-white/70" : "text-black/65";
  const navLinkClass = onDarkHero
    ? "rounded-full px-2.5 py-2 text-[13px] font-semibold text-white/90 transition-colors duration-200 ease-out hover:bg-white/10 hover:text-white xl:px-3"
    : "rounded-full px-2.5 py-2 text-[13px] font-semibold text-black/70 transition-colors duration-200 ease-out hover:bg-black/5 hover:text-black xl:px-3";
  const navLinkActiveClass = onDarkHero
    ? "rounded-full bg-white/12 px-2.5 py-2 text-[13px] font-semibold text-white ring-1 ring-white/35 transition-colors duration-200 ease-out xl:px-3"
    : "rounded-full bg-black/5 px-2.5 py-2 text-[13px] font-semibold text-black ring-1 ring-black/15 transition-colors duration-200 ease-out xl:px-3";
  const iconBtnClass = onDarkHero
    ? "text-white hover:bg-white/10"
    : "text-black hover:bg-black/5";

  const isNavActive = (href: string) => {
    if (href.startsWith("/")) {
      return location.pathname === href || location.pathname.startsWith(`${href}/`);
    }
    if (!href.startsWith("#")) return false;
    return location.pathname === "/" && location.hash === href;
  };

  const scrollToHash = (href: string) => {
    const id = href.startsWith("#") ? href.slice(1) : href;
    if (!scrollToIdWithHeaderOffset(id, "smooth")) return;
    window.history.pushState(null, "", href.startsWith("#") ? href : `#${href}`);
  };

  const handleHashClick = (href: string) => {
    if (href === "#calculator") {
      navigate("/calculator");
      return;
    }
    if (href === "#faq") {
      navigate("/faq");
      return;
    }
    if (!href.startsWith("#")) return;
    if (location.pathname !== "/") {
      navigate({ pathname: "/", hash: href.slice(1) });
      return;
    }
    scrollToHash(href);
  };

  const handleLogoClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    setOpen(false);
    navigate({ pathname: "/", hash: "", search: "" });
  };

  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => {
    const updateScrolled = () => {
      const hero = document.getElementById("home");
      if (!hero) {
        // Calculator/FAQ/etc. are light from the first paint — never use white-on-glass here.
        setScrolled(true);
        return;
      }
      // Stay dark only while the floating bar still sits over the hero.
      // Header chrome is ~pt-5 + 72px ≈ 92px; flip before the bar hangs over light sections.
      const heroBottom = hero.getBoundingClientRect().bottom;
      setScrolled(heroBottom <= 120);
    };
    updateScrolled();
    window.addEventListener("scroll", updateScrolled, { passive: true });
    window.addEventListener("resize", updateScrolled);
    return () => {
      window.removeEventListener("scroll", updateScrolled);
      window.removeEventListener("resize", updateScrolled);
    };
  }, [location.pathname]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-4 transition-[padding] duration-300 sm:px-4 sm:pt-5">
      <div
        className={`mx-auto flex h-14 max-w-[1352px] items-center justify-between gap-2 rounded-[24px] border px-3 backdrop-blur-[18px] transition-[background-color,border-color,box-shadow] duration-300 sm:h-[72px] sm:px-4 lg:px-5 ${
          scrolled
            ? "border-black/10 bg-white/95 shadow-card"
            : "border-white/15 bg-[#191817]/92 shadow-[0_18px_50px_-28px_rgba(0,0,0,0.75)]"
        }`}
      >
        <AnimatedLink
          to="/"
          onClick={handleLogoClick}
          aria-label="На главную"
          className="flex min-w-0 items-center gap-2.5 rounded-xl outline-none transition-transform duration-200 ease-out hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <img
            src={logo}
            alt=""
            className="h-9 w-9 shrink-0 rounded-xl object-cover sm:h-10 sm:w-10"
            width={640}
            height={640}
            aria-hidden
          />
          <div className="min-w-0 leading-tight">
            <div className={`truncate text-sm font-extrabold tracking-wide sm:text-[15px] ${brandTextClass}`}>{brandName}</div>
            <div className={`text-[9px] font-semibold uppercase tracking-[0.16em] sm:text-[10px] ${muteTextClass}`}>
              Пригон авто
            </div>
          </div>
        </AnimatedLink>

        <div className={`mx-1 hidden h-8 w-px shrink-0 xl:block ${onDarkHero ? "bg-white/15" : "bg-border"}`} aria-hidden />

        <nav className="hidden items-center gap-0.5 xl:flex">
          {regionNavItems.length > 0 && (
            <div className="group relative">
              <button type="button" className={`inline-flex items-center gap-1 ${navLinkClass}`}>
                Направления <ChevronDown className="h-3.5 w-3.5 transition-transform duration-200 ease-out group-hover:rotate-180" aria-hidden />
              </button>
              <div className="invisible absolute left-0 top-full z-50 min-w-52 translate-y-2 rounded-2xl border border-border bg-card p-2 opacity-0 shadow-elevated ring-1 ring-black/10 transition-all duration-200 ease-out group-hover:visible group-hover:translate-y-1 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-1 group-focus-within:opacity-100">
                <AnimatedLink
                  to="/cars"
                  className="mb-1 block rounded-xl border-b border-border/60 px-3 py-2.5 text-sm font-bold text-foreground transition-colors duration-200 hover:bg-secondary"
                >
                  Все направления
                </AnimatedLink>
                {regionNavItems.map((n) => (
                  <AnimatedLink
                    key={n.href}
                    to={n.href}
                    className="block rounded-xl px-3 py-2 text-sm font-semibold text-muted-foreground transition-colors duration-200 hover:bg-secondary hover:text-foreground"
                  >
                    {n.label}
                  </AnimatedLink>
                ))}
              </div>
            </div>
          )}
          {mainNavItems.map((n) => {
            const active = isNavActive(n.href);
            const linkClass = active ? navLinkActiveClass : navLinkClass;
            if (n.href.startsWith("/")) {
              return (
                <AnimatedLink
                  key={n.href}
                  to={n.href}
                  className={linkClass}
                  aria-current={active ? "page" : undefined}
                >
                  {n.label}
                </AnimatedLink>
              );
            }
            return (
              <a
                key={n.href}
                href={n.href}
                onClick={(event) => {
                  event.preventDefault();
                  handleHashClick(n.href);
                }}
                className={linkClass}
                aria-current={active ? "page" : undefined}
              >
                {n.label}
              </a>
            );
          })}
        </nav>

        <div className="ml-auto hidden items-center gap-3 lg:flex">
          <div className="hidden flex-col items-end gap-0.5 text-right xl:flex">
            <a
              href={content.siteSettings.phoneHref}
              className={`inline-flex items-center gap-2 text-sm transition-colors duration-200 ease-out ${muteTextClass} hover:text-accent`}
            >
              <Phone className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden />
              {content.siteSettings.phone}
            </a>
            {headerTelegramHref ? (
              <a
                href={headerTelegramHref}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-2 text-xs transition-colors duration-200 ease-out ${muteTextClass} hover:text-accent`}
              >
                <Send className="h-3 w-3 shrink-0 text-accent" aria-hidden />
                {headerTelegramLabel}
              </a>
            ) : null}
          </div>
          <Button asChild variant="hero" size="sm" className="h-11 gap-1.5 rounded-full px-4 text-[0.82rem] shadow-gold">
            {isRouterLinkTarget(headerCtaHref) ? (
              <AnimatedLink to={headerCtaHref}>
                {headerCta.label}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </AnimatedLink>
            ) : (
              <a
                href={headerCtaHref}
                onClick={(event) => {
                  if (!headerCtaHref.startsWith("#") && !headerCtaHref.startsWith("/#")) return;
                  event.preventDefault();
                  handleHashClick(headerCtaHref.startsWith("/#") ? headerCtaHref.slice(1) : headerCtaHref);
                }}
              >
                {headerCta.label}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </a>
            )}
          </Button>
        </div>

        <a
          href={content.siteSettings.phoneHref}
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-transparent transition-all duration-200 ease-out active:scale-[0.98] lg:hidden ${iconBtnClass}`}
          aria-label={`Позвонить: ${content.siteSettings.phone}`}
        >
          <Phone className="h-5 w-5" aria-hidden />
        </a>

        <button
          onClick={() => setOpen((v) => !v)}
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors duration-200 ease-out active:scale-[0.98] xl:hidden ${iconBtnClass}`}
          aria-label={open ? "Закрыть меню" : "Открыть меню"}
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <>
          <button
            type="button"
            className="fixed inset-0 z-40 bg-black/35 backdrop-blur-[1px] xl:hidden"
            aria-label="Закрыть меню"
            onClick={() => setOpen(false)}
          />
          <div className="relative z-50 mx-auto mt-2 max-w-[1352px] rounded-[24px] border border-border bg-background/96 py-4 shadow-card backdrop-blur-xl xl:hidden">
            <div className="flex flex-col gap-1 px-2">
              {regionNavItems.length > 0 && (
                <>
                  <div className="px-3 pb-1 pt-2 text-xs font-bold uppercase tracking-[0.24em] text-muted-foreground">Направления</div>
                  <AnimatedLink
                    to="/cars"
                    onClick={() => setOpen(false)}
                    className="rounded-xl px-3 py-3 font-semibold text-foreground transition-colors duration-200 hover:bg-secondary"
                  >
                    Все направления
                  </AnimatedLink>
                  {regionNavItems.map((n) => (
                    <AnimatedLink
                      key={n.href}
                      to={n.href}
                      onClick={() => setOpen(false)}
                      className="rounded-xl px-3 py-3 text-foreground transition-colors duration-200 hover:bg-secondary"
                    >
                      {n.label}
                    </AnimatedLink>
                  ))}
                </>
              )}
              {mainNavItems.length > 0 && (
                <div className="px-3 pb-1 pt-3 text-xs font-bold uppercase tracking-[0.24em] text-muted-foreground">Меню</div>
              )}
              {mainNavItems.map((n) =>
                n.href.startsWith("/") ? (
                  <AnimatedLink
                    key={n.href}
                    to={n.href}
                    onClick={() => setOpen(false)}
                    className="min-h-11 rounded-xl px-3 py-3 text-foreground hover:bg-secondary"
                  >
                    {n.label}
                  </AnimatedLink>
                ) : (
                  <a
                    key={n.href}
                    href={n.href}
                    onClick={(event) => {
                      event.preventDefault();
                      setOpen(false);
                      handleHashClick(n.href);
                    }}
                    className="min-h-11 rounded-xl px-3 py-3 text-foreground hover:bg-secondary"
                  >
                    {n.label}
                  </a>
                ),
              )}
              <a
                href={content.siteSettings.phoneHref}
                className="mt-1 inline-flex min-h-11 items-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold text-foreground transition-colors duration-200 hover:bg-secondary md:hidden"
              >
                <Phone className="h-4 w-4 shrink-0" aria-hidden />
                {content.siteSettings.phone}
              </a>
              {headerTelegramHref ? (
                <a
                  href={headerTelegramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm text-muted-foreground transition-colors duration-200 hover:bg-secondary hover:text-foreground"
                >
                  <Send className="h-4 w-4 shrink-0" aria-hidden />
                  {headerTelegramLabel}
                </a>
              ) : null}
              <Button asChild variant="hero" className="mt-3">
                {isRouterLinkTarget(headerCtaHref) ? (
                  <AnimatedLink to={headerCtaHref} onClick={() => setOpen(false)}>
                    {headerCta.label}
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </AnimatedLink>
                ) : (
                  <a
                    href={headerCtaHref}
                    onClick={(event) => {
                      setOpen(false);
                      if (!headerCtaHref.startsWith("#") && !headerCtaHref.startsWith("/#")) return;
                      event.preventDefault();
                      handleHashClick(headerCtaHref.startsWith("/#") ? headerCtaHref.slice(1) : headerCtaHref);
                    }}
                  >
                    {headerCta.label}
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </a>
                )}
              </Button>
            </div>
          </div>
        </>
      )}
    </header>
  );
};
