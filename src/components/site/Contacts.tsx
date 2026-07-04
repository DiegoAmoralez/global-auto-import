import { useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Phone, Mail, MapPin, Clock, Send, CheckCircle2, type LucideIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useCms } from "@/lib/cms/useCms";
import { resolveMailtoHref, resolveTelegramHref } from "@/lib/cms/contactLinks";
import { LeadSubmitError, submitLead } from "@/lib/leads/submitLead";
import { formatMoneyInput } from "@/lib/formatMoneyInput";

const COUNTRY_OPTIONS = ["Корея", "Китай", "США", "Европа", "ОАЭ", "Не определился"];

export const Contacts = () => {
  const { content } = useCms();
  const { siteSettings, contacts } = content;
  const { toast } = useToast();
  const telegramHref = resolveTelegramHref(siteSettings.telegramHref, siteSettings.telegram);
  const mailHref = resolveMailtoHref(siteSettings.email);
  const showWhatsapp = Boolean(siteSettings.whatsappHref?.trim());
  const [successOpen, setSuccessOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const [country, setCountry] = useState("");
  const [budget, setBudget] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get("name") ?? "").trim();
    const phone = String(formData.get("phone") ?? "").trim();
    if (!name || !phone) return;

    setIsSubmitting(true);
    try {
      const outcome = await submitLead({
        source: "contacts",
        contact: { name, phone },
        context: {
          "Модель автомобиля": String(formData.get("model") ?? "").trim() || "—",
          "Страна авто": country || "—",
          "Бюджет, USD": budget.trim() || "—",
          Комментарий: String(formData.get("comment") ?? "").trim() || "—",
        },
      });
      if (outcome.telegramWarning) {
        toast({ title: "Telegram не отправлен", description: outcome.telegramWarning, variant: "destructive" });
      }
      setSuccessOpen(true);
      form.reset();
      setCountry("");
      setBudget("");
    } catch (error: unknown) {
      toast({
        title: "Заявка не отправлена",
        description: error instanceof LeadSubmitError ? error.message : "Попробуйте ещё раз или напишите в мессенджер.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSuccessOpenChange = (open: boolean) => {
    setSuccessOpen(open);
    if (!open) {
      setFormKey((key) => key + 1);
      setCountry("");
      setBudget("");
    }
  };

  return (
    <section id="contacts" className="bg-surface-dark py-10 sm:py-12 lg:py-16">
      <div className="container">
        <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
          <div className="hidden lg:block">
            <div className="mb-3 text-xs uppercase tracking-[0.3em] text-accent sm:mb-4">{contacts.kicker}</div>
            <h2 className="text-balance text-2xl font-bold text-on-dark sm:text-3xl lg:text-5xl">{contacts.heading}</h2>
            <p className="mt-4 text-sm leading-relaxed text-on-dark/70 sm:mt-5 sm:text-base lg:text-lg">{contacts.intro}</p>

            <div className="mt-6 grid gap-3 sm:mt-8 sm:gap-4">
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
              <Info icon={MapPin} title={contacts.officeLabel}>
                {contacts.office}
              </Info>
              <Info icon={Clock} title={contacts.hoursLabel}>
                {contacts.hours}
              </Info>
            </div>
          </div>

          <form
            key={formKey}
            id="contact-request"
            onSubmit={handleSubmit}
            className="scroll-mt-24 rounded-3xl border border-white/10 bg-surface-elevated p-5 shadow-elevated sm:p-6 lg:p-8"
          >
            <div className="mb-5 border-b border-white/10 pb-4 sm:mb-6">
              <h3 className="text-lg font-bold text-on-dark sm:text-xl">Оставить заявку</h3>
              <p className="mt-1 text-sm text-on-dark/60">Ответим в рабочее время и пришлём ориентир по срокам и бюджету.</p>
            </div>

            <div className="space-y-4 sm:space-y-5">
              <DarkField label="Имя">
                <Input
                  name="name"
                  required
                  autoComplete="name"
                  className="h-12 border-white/10 bg-white/5 text-base text-on-dark"
                />
              </DarkField>
              <DarkField label="Телефон">
                <Input
                  name="phone"
                  required
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  className="h-12 border-white/10 bg-white/5 text-base text-on-dark"
                />
              </DarkField>
              <DarkField label="Модель автомобиля">
                <Input
                  name="model"
                  placeholder="Например, BMW X5 или Zeekr 001"
                  className="h-12 border-white/10 bg-white/5 text-base text-on-dark"
                />
              </DarkField>
              <DarkField label={contacts.countryLabel}>
                <Select value={country || undefined} onValueChange={setCountry}>
                  <SelectTrigger
                    aria-label={contacts.countryLabel}
                    className="h-12 rounded-xl border-white/10 bg-white/5 text-base text-on-dark focus:border-accent focus:ring-accent"
                  >
                    <SelectValue placeholder={contacts.countryPlaceholder} />
                  </SelectTrigger>
                  <SelectContent className="border-border bg-card text-foreground">
                    {COUNTRY_OPTIONS.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </DarkField>
              <DarkField label={contacts.budgetLabel}>
                <Input
                  name="budget"
                  inputMode="numeric"
                  value={budget}
                  onChange={(e) => setBudget(formatMoneyInput(e.target.value))}
                  placeholder={contacts.budgetPlaceholder}
                  autoComplete="off"
                  className="h-12 border-white/10 bg-white/5 text-base text-on-dark"
                />
              </DarkField>
              <DarkField label={contacts.commentLabel}>
                <Textarea
                  name="comment"
                  rows={4}
                  className="min-h-28 border-white/10 bg-white/5 text-base text-on-dark"
                />
              </DarkField>
              <Button
                type="submit"
                variant="hero"
                size="xl"
                disabled={isSubmitting}
                className="mt-1 h-12 w-full text-base shadow-gold transition-transform duration-200 active:scale-[0.98] sm:h-14"
              >
                {isSubmitting ? "Отправка…" : contacts.submitLabel}
              </Button>
            </div>
          </form>
        </div>
      </div>

      <Dialog open={successOpen} onOpenChange={handleSuccessOpenChange}>
        <DialogContent className="max-w-md border-border bg-card text-center shadow-card sm:rounded-3xl">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-accent/15 text-accent">
            <CheckCircle2 className="h-8 w-8" aria-hidden />
          </div>
          <DialogTitle className="text-balance text-2xl font-bold tracking-tight">{contacts.successTitle}</DialogTitle>
          <DialogDescription className="pt-2 text-base leading-relaxed text-muted-foreground">{contacts.successText}</DialogDescription>
          <Button type="button" variant="hero" className="mt-4 h-12 w-full" onClick={() => handleSuccessOpenChange(false)}>
            Закрыть
          </Button>
        </DialogContent>
      </Dialog>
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
  children: ReactNode;
}) => (
  <div className="flex items-start gap-3 rounded-2xl border border-white/5 bg-white/[0.03] p-3 sm:gap-4 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0">
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent sm:h-11 sm:w-11">
      <Icon className="h-5 w-5" aria-hidden />
    </div>
    <div className="min-w-0">
      <div className="text-[11px] uppercase tracking-widest text-on-dark/55">{title}</div>
      <div className="text-sm font-semibold text-on-dark sm:text-base">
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

const DarkField = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="space-y-2">
    <Label className="text-sm text-on-dark/80">{label}</Label>
    {children}
  </div>
);
