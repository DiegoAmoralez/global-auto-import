import type { ReactNode } from "react";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { resolveMailtoHref, resolveTelegramHref } from "@/lib/cms/contactLinks";
import { useCms } from "@/lib/cms/useCms";

const displayValue = (value: string, fallback = "Не указано") => {
  const trimmed = value.trim();
  return trimmed || fallback;
};

export const LegalContactBlock = () => {
  const { content } = useCms();
  const { siteSettings } = content;
  const brandName = siteSettings.brandName.replace(/\s+/g, " ").trim() || "PKMOTORS";
  const phoneHref = siteSettings.phoneHref.trim() || (siteSettings.phone.trim() ? `tel:${siteSettings.phone.replace(/\s+/g, "")}` : "");
  const telegramHref = resolveTelegramHref(siteSettings.telegramHref, siteSettings.telegram);
  const mailtoHref = resolveMailtoHref(siteSettings.email);
  const whatsappHref = siteSettings.whatsappHref.trim();

  return (
    <div className="mt-4 rounded-2xl border border-border bg-secondary/30 p-5">
      <div className="mb-4 text-lg font-bold text-foreground">{brandName}</div>
      <dl className="space-y-3 text-sm">
        <ContactRow icon={MapPin} label="Адрес">
          {displayValue(siteSettings.address)}
        </ContactRow>
        <ContactRow icon={Mail} label="E-mail">
          {mailtoHref ? (
            <a href={mailtoHref} className="font-semibold text-accent transition-colors hover:text-accent/80">
              {displayValue(siteSettings.email)}
            </a>
          ) : (
            displayValue(siteSettings.email)
          )}
        </ContactRow>
        <ContactRow icon={Phone} label="Телефон">
          {phoneHref ? (
            <a href={phoneHref} className="font-semibold text-accent transition-colors hover:text-accent/80">
              {displayValue(siteSettings.phone)}
            </a>
          ) : (
            displayValue(siteSettings.phone)
          )}
        </ContactRow>
        {siteSettings.telegram.trim() ? (
          <ContactRow icon={MessageCircle} label="Telegram">
            {telegramHref ? (
              <a
                href={telegramHref}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-accent transition-colors hover:text-accent/80"
              >
                {siteSettings.telegram.trim()}
              </a>
            ) : (
              siteSettings.telegram.trim()
            )}
          </ContactRow>
        ) : null}
        {whatsappHref ? (
          <ContactRow icon={MessageCircle} label="WhatsApp">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-accent transition-colors hover:text-accent/80"
            >
              {displayValue(siteSettings.whatsappLabel, siteSettings.phone.trim() || "WhatsApp")}
            </a>
          </ContactRow>
        ) : null}
      </dl>
    </div>
  );
};

const ContactRow = ({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof MapPin;
  label: string;
  children: ReactNode;
}) => (
  <div className="grid gap-1 sm:grid-cols-[7rem,1fr] sm:gap-3">
    <dt className="flex items-center gap-2 font-semibold text-foreground">
      <Icon className="h-4 w-4 shrink-0 text-accent" aria-hidden />
      {label}
    </dt>
    <dd className="text-muted-foreground">{children}</dd>
  </div>
);
