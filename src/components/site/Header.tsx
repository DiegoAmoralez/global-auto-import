import { useEffect, useState } from "react";
import { Menu, X, Phone } from "lucide-react";
import logo from "@/assets/logo.jpg";
import { Button } from "@/components/ui/button";

const NAV = [
  { href: "#home", label: "Главная" },
  { href: "#korea", label: "Корея" },
  { href: "#china", label: "Китай" },
  { href: "#usa", label: "США" },
  { href: "#calculator", label: "Калькулятор" },
  { href: "#cars", label: "Примеры авто" },
  { href: "#how", label: "Как мы работаем" },
  { href: "#contacts", label: "Контакты" },
];

export const Header = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-surface-dark/90 backdrop-blur-xl border-b border-white/5"
          : "bg-transparent"
      }`}
    >
      <div className="container flex items-center justify-between h-20">
        <a href="#home" className="flex items-center gap-3">
          <img src={logo} alt="PK Motors logo" className="h-11 w-11 rounded-xl object-cover" />
          <div className="hidden sm:block leading-tight">
            <div className="text-on-dark font-bold tracking-wide">PK MOTORS</div>
            <div className="text-[11px] text-on-dark/60 uppercase tracking-[0.2em]">Import • Korea • China • USA</div>
          </div>
        </a>

        <nav className="hidden xl:flex items-center gap-7">
          {NAV.map((n) => (
            <a
              key={n.href}
              href={n.href}
              className="text-sm text-on-dark/75 hover:text-accent transition-colors"
            >
              {n.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <a href="tel:+77000000000" className="text-on-dark/80 hover:text-accent flex items-center gap-2 text-sm">
            <Phone className="h-4 w-4" /> +7 700 000 00 00
          </a>
          <Button asChild variant="hero" size="sm">
            <a href="#calculator">Рассчитать стоимость</a>
          </Button>
        </div>

        <button
          onClick={() => setOpen((v) => !v)}
          className="xl:hidden text-on-dark p-2"
          aria-label="Меню"
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {open && (
        <div className="xl:hidden bg-surface-dark border-t border-white/5">
          <div className="container py-4 flex flex-col gap-1">
            {NAV.map((n) => (
              <a
                key={n.href}
                href={n.href}
                onClick={() => setOpen(false)}
                className="py-3 text-on-dark/85 hover:text-accent border-b border-white/5"
              >
                {n.label}
              </a>
            ))}
            <Button asChild variant="hero" className="mt-3">
              <a href="#calculator" onClick={() => setOpen(false)}>Рассчитать стоимость</a>
            </Button>
          </div>
        </div>
      )}
    </header>
  );
};