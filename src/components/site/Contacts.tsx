import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Phone, Mail, MapPin, Clock, Send, CheckCircle2, type LucideIcon } from "lucide-react";
import { useCms } from "@/lib/cms/useCms";
import { resolveMailtoHref, resolveTelegramHref } from "@/lib/cms/contactLinks";

export const Contacts = () => {
  const { content } = useCms();
  const { siteSettings, contacts } = content;
  const telegramHref = resolveTelegramHref(siteSettings.telegramHref, siteSettings.telegram);
  const mailHref = resolveMailtoHref(siteSettings.email);
  const showWhatsapp = Boolean(siteSettings.whatsappHref?.trim());
  const [sent, setSent] = useState(false);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <section id="contacts" className="py-12 lg:py-16 bg-surface-dark">
      <div className="container">
        <div className="grid lg:grid-cols-2 gap-8">
          <div>
            <div className="text-accent text-xs uppercase tracking-[0.3em] mb-4">{contacts.kicker}</div>
            <h2 className="text-on-dark text-4xl lg:text-5xl font-bold text-balance">
              {contacts.heading}
            </h2>
            <p className="mt-5 text-on-dark/70 text-lg">
              {contacts.intro}
            </p>

            <div className="mt-8 space-y-4">
              <Info icon={Phone} title={contacts.infoPhoneTitle} href={siteSettings.phoneHref.trim() || undefined}>
                {siteSettings.phone}
              </Info>
              {showWhatsapp && (
                <Info icon={Phone} title={contacts.infoWhatsappTitle} href={siteSettings.whatsappHref.trim()}>
                  {siteSettings.whatsappLabel.trim() || siteSettings.phone}
                </Info>
              )}
              <Info icon={Send} title={contacts.infoTelegramTitle} href={telegramHref || undefined}>
                {siteSettings.telegram}
              </Info>
              <Info icon={Mail} title={contacts.infoEmailTitle} href={mailHref || undefined}>
                {siteSettings.email}
              </Info>
              <Info icon={MapPin} title={contacts.officeLabel}>{contacts.office}</Info>
              <Info icon={Clock} title={contacts.hoursLabel}>{contacts.hours}</Info>
            </div>
          </div>

          <form id="contact-request" onSubmit={submit} className="bg-surface-elevated border border-white/10 rounded-3xl p-8 shadow-elevated scroll-mt-24">
            {sent ? (
              <div className="flex flex-col items-center text-center py-12">
                <div className="w-16 h-16 rounded-full bg-accent/15 text-accent flex items-center justify-center mb-5">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-on-dark text-2xl font-bold mb-2">{contacts.successTitle}</h3>
                <p className="text-on-dark/70">{contacts.successText}</p>
              </div>
            ) : (
              <div className="space-y-4">
                <DarkField label="Имя"><Input required className="bg-white/5 border-white/10 text-on-dark" /></DarkField>
                <DarkField label="Телефон"><Input required type="tel" className="bg-white/5 border-white/10 text-on-dark" /></DarkField>
                <DarkField label="Модель автомобиля">
                  <Input placeholder="Например, BMW X5 или Zeekr 001" className="bg-white/5 border-white/10 text-on-dark" />
                </DarkField>
                <DarkField label={contacts.countryLabel}>
                  <Select>
                    <SelectTrigger className="bg-white/5 border-white/10 text-on-dark"><SelectValue placeholder={contacts.countryPlaceholder} /></SelectTrigger>
                    <SelectContent>
                      {["Корея", "Китай", "США", "Европа", "ОАЭ", "Не определился"].map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </DarkField>
                <DarkField label={contacts.budgetLabel}><Input type="number" placeholder={contacts.budgetPlaceholder} className="bg-white/5 border-white/10 text-on-dark" /></DarkField>
                <DarkField label={contacts.commentLabel}><Textarea rows={4} className="bg-white/5 border-white/10 text-on-dark" /></DarkField>
                <Button type="submit" variant="hero" size="xl" className="mt-2 w-full text-base shadow-gold">
                  {contacts.submitLabel}
                </Button>
              </div>
            )}
          </form>
        </div>
      </div>
    </section>
  );
};

const Info = ({
  icon: Icon,
  title,
  href,
  children,
}: {
  icon: LucideIcon;
  title: string;
  href?: string;
  children: React.ReactNode;
}) => (
  <div className="flex items-start gap-4">
    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent">
      <Icon className="h-5 w-5" aria-hidden />
    </div>
    <div className="min-w-0">
      <div className="text-xs uppercase tracking-widest text-on-dark/55">{title}</div>
      <div className="font-semibold text-on-dark">
        {href ? (
          <a
            href={href}
            {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="rounded-md underline-offset-4 transition-colors duration-200 hover:text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface-dark"
          >
            {children}
          </a>
        ) : (
          children
        )}
      </div>
    </div>
  </div>
);

const DarkField = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="space-y-2">
    <Label className="text-on-dark/80 text-sm">{label}</Label>
    {children}
  </div>
);