import { useEffect, useState, type MouseEvent } from "react";
import { Menu, X, Phone } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import logo from "@/assets/logo.jpg";
import { Button } from "@/components/ui/button";
import { useCms } from "@/lib/cms/useCms";
import { appHref, isRouterLinkTarget } from "@/lib/routes";
import { scrollToAnchorCentered } from "@/lib/scrollAnchor";

const REGION_PAGE_PATHS: Record<string, string> = {
  korea: "/korea",
  china: "/china",
  usa: "/usa",
};

export const Header = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { content } = useCms();
  const navItems = content.navigation
    .filter((item) => item.visible && item.id !== "home" && item.href !== "/")
    .map((item) => {
      if (item.id === "cars") return { ...item, href: "/cars" };
      if (item.id === "calculator") return { ...item, href: "/calculator" };
      const regionPath = REGION_PAGE_PATHS[item.id];
      if (regionPath) return { ...item, href: regionPath };
      return item;
    })
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const brandName = content.siteSettings.brandName.replace(/\s+/g, "");
  const headerCta = content.hero.primaryCta;
  const headerCtaHref = appHref(headerCta.href);

  const scrollToHash = (href: string) => {
    if (!scrollToAnchorCentered(href, "smooth")) return;
    window.history.pushState(null, "", href);
  };

  const handleHashClick = (href: string) => {
    if (href === "#calculator") {
      navigate("/calculator");
      return;
    }
    if (!href.startsWith("#")) return;
    if (location.pathname !== "/") {
      navigate(`/${href}`);
      window.setTimeout(() => scrollToHash(href), 100);
      return;
    }
    scrollToHash(href);
  };

  const handleLogoClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    setOpen(false);
    navigate({ pathname: "/", hash: "", search: "" });
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="fixed top-0 inset-x-0 z-50 px-3 pt-3 transition-all duration-300">
      <div className={`container flex h-16 items-center justify-between rounded-2xl border backdrop-blur-xl transition-all duration-300 ${scrolled ? "border-border/80 bg-background/95 shadow-card" : "border-white/70 bg-background/90 shadow-soft"}`}>
        <Link
          to="/"
          onClick={handleLogoClick}
          aria-label="На главную"
          className="flex items-center gap-3 rounded-xl outline-none transition-transform duration-200 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <img src={logo} alt="" className="h-10 w-10 rounded-xl object-cover" aria-hidden />
          <div className="hidden sm:block leading-tight">
            <div className="font-bold tracking-wide text-foreground">{brandName}</div>
            <div className="text-[11px] text-muted-foreground uppercase tracking-[0.2em]">{content.siteSettings.brandTagline}</div>
          </div>
        </Link>

        <nav className="hidden xl:flex items-center gap-5">
          {navItems.map((n) =>
            n.href.startsWith("/") ? (
              <Link key={n.href} to={n.href} className="rounded-full px-1 py-2 text-sm font-medium text-muted-foreground transition-colors duration-200 hover:text-foreground">{n.label}</Link>
            ) : (
              <a key={n.href} href={n.href} onClick={(event) => { event.preventDefault(); handleHashClick(n.href); }} className="rounded-full px-1 py-2 text-sm font-medium text-muted-foreground transition-colors duration-200 hover:text-foreground">{n.label}</a>
            ),
          )}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <a href={content.siteSettings.phoneHref} className="text-muted-foreground hover:text-foreground flex items-center gap-2 text-sm">
            <Phone className="h-4 w-4" /> {content.siteSettings.phone}
          </a>
          <Button asChild variant="hero" size="sm">
            {isRouterLinkTarget(headerCtaHref) ? (
              <Link to={headerCtaHref}>{headerCta.label}</Link>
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
              </a>
            )}
          </Button>
        </div>

        <button
          onClick={() => setOpen((v) => !v)}
          className="xl:hidden text-foreground p-2"
          aria-label="Меню"
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {open && (
        <div className="container mt-2 rounded-2xl border border-border bg-background/95 py-4 shadow-card backdrop-blur-xl xl:hidden">
          <div className="flex flex-col gap-1">
            {navItems.map((n) =>
              n.href.startsWith("/") ? (
                <Link key={n.href} to={n.href} onClick={() => setOpen(false)} className="rounded-xl px-3 py-3 text-foreground hover:bg-secondary">{n.label}</Link>
              ) : (
                <a key={n.href} href={n.href} onClick={(event) => { event.preventDefault(); setOpen(false); handleHashClick(n.href); }} className="rounded-xl px-3 py-3 text-foreground hover:bg-secondary">{n.label}</a>
              ),
            )}
            <Button asChild variant="hero" className="mt-3">
              {isRouterLinkTarget(headerCtaHref) ? (
                <Link to={headerCtaHref} onClick={() => setOpen(false)}>
                  {headerCta.label}
                </Link>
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
                </a>
              )}
            </Button>
          </div>
        </div>
      )}
    </header>
  );
};