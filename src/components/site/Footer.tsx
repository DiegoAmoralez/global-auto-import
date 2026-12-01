import { AnimatedLink } from "@/components/site/AnimatedLink";
import logo from "@/assets/logo.jpg";
import { isRouterLinkTarget } from "@/lib/routes";
import { useCms } from "@/lib/cms/useCms";

export const Footer = () => {
  const { content } = useCms();
  const { siteSettings, contacts } = content;
  const brand = siteSettings.brandName.replace(/\s+/g, " ").trim() || "PKMOTORS";
  const brandUpper = brand.toUpperCase();
  const legal = [...siteSettings.legalLinks].filter((l) => l.visible).sort((a, b) => a.sortOrder - b.sortOrder);
  const legalRequisites = siteSettings.footerLegalRequisites?.trim() ?? "";

  return (
    <footer className="bg-black pb-8 pt-10 text-on-dark">
      <div className="container">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="mb-4 flex items-center gap-3">
              <img src={logo} alt="" className="h-12 w-12 rounded-xl object-cover" aria-hidden />
              <div>
                <div className="font-bold tracking-wide">{brandUpper}</div>
                <div className="text-[10px] uppercase tracking-[0.25em] text-on-dark/50">{siteSettings.brandTagline}</div>
              </div>
            </div>
            <p className="text-sm text-on-dark/60">{siteSettings.footerIntro}</p>
          </div>

          <FooterCol
            title="Навигация"
            items={[
              ["Главная", "/"],
              ["Авто в наличии", "/in-stock"],
              ["Калькулятор", "/calculator"],
              ["Примеры авто", "/cars"],
              ["Как мы работаем", "/#how"],
            ]}
          />

          <FooterCol
            title="Страны"
            items={[
              ["Авто из Кореи", "/korea"],
              ["Авто из Китая", "/china"],
              ["Авто из США", "/usa"],
              ["Авто из Европы", "/europe"],
              ["Авто из ОАЭ", "/uae"],
            ]}
          />

          <div>
            <div className="mb-4 font-semibold">Контакты</div>
            <ul className="space-y-2 text-sm text-on-dark/65">
              <li>{siteSettings.phone}</li>
              <li>{siteSettings.email}</li>
              <li>Telegram: {siteSettings.telegram}</li>
              <li>{contacts.office || siteSettings.address}</li>
              <li>
                {contacts.hoursLabel}: {contacts.hours}
              </li>
            </ul>
          </div>
        </div>

        {legalRequisites ? (
          <div className="mt-8 border-t border-white/10 pt-5">
            <p className="max-w-4xl whitespace-pre-line text-[11px] leading-relaxed text-on-dark/55 sm:text-xs">
              {legalRequisites}
            </p>
          </div>
        ) : null}

        <div
          className={`flex flex-wrap items-center justify-between gap-4 text-xs text-on-dark/45 ${
            legalRequisites ? "mt-5 pt-0" : "mt-8 border-t border-white/10 pt-5"
          }`}
        >
          <div>
            © {new Date().getFullYear()} {brand}. Все права защищены.
          </div>
          {legal.length > 0 && (
            <div className="flex flex-wrap gap-5">
              {legal.map((item) =>
                isRouterLinkTarget(item.href) ? (
                  <AnimatedLink key={item.id} to={item.href} className="transition-colors duration-200 hover:text-accent">
                    {item.label}
                  </AnimatedLink>
                ) : (
                  <a key={item.id} href={item.href} className="transition-colors hover:text-accent">
                    {item.label}
                  </a>
                ),
              )}
            </div>
          )}
        </div>
      </div>
    </footer>
  );
};

const FooterCol = ({ title, items }: { title: string; items: [string, string][] }) => (
  <div>
    <div className="mb-4 font-semibold">{title}</div>
    <ul className="space-y-2 text-sm text-on-dark/65">
      {items.map(([l, h]) => (
        <li key={l}>
          {isRouterLinkTarget(h) ? (
            <AnimatedLink to={h} className="transition-colors duration-200 hover:text-accent">
              {l}
            </AnimatedLink>
          ) : (
            <a href={h} className="transition-colors hover:text-accent">
              {l}
            </a>
          )}
        </li>
      ))}
    </ul>
  </div>
);
