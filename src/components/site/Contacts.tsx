import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Phone, Mail, MapPin, Clock, Send, CheckCircle2 } from "lucide-react";

export const Contacts = () => {
  const [sent, setSent] = useState(false);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <section id="contacts" className="py-24 lg:py-32 bg-surface-dark">
      <div className="container">
        <div className="grid lg:grid-cols-2 gap-12">
          <div>
            <div className="text-accent text-xs uppercase tracking-[0.3em] mb-4">Контакты</div>
            <h2 className="text-on-dark text-4xl lg:text-5xl font-bold text-balance">
              Готовы обсудить ваш будущий автомобиль?
            </h2>
            <p className="mt-5 text-on-dark/70 text-lg">
              Оставьте заявку — менеджер свяжется в течение 15 минут и предложит варианты под ваш бюджет.
            </p>

            <div className="mt-10 space-y-4">
              <Info icon={Phone} title="Телефон / WhatsApp">+7 700 000 00 00</Info>
              <Info icon={Send} title="Telegram">@pkmotors</Info>
              <Info icon={Mail} title="Email">info@pkmotors.com</Info>
              <Info icon={MapPin} title="Офис">Алматы, ул. Назарбаева 100, офис 25</Info>
              <Info icon={Clock} title="Часы работы">Пн–Сб: 09:00–20:00</Info>
            </div>
          </div>

          <form onSubmit={submit} className="bg-surface-elevated border border-white/10 rounded-3xl p-8 shadow-elevated">
            {sent ? (
              <div className="flex flex-col items-center text-center py-12">
                <div className="w-16 h-16 rounded-full bg-accent/15 text-accent flex items-center justify-center mb-5">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-on-dark text-2xl font-bold mb-2">Заявка отправлена</h3>
                <p className="text-on-dark/70">Менеджер свяжется с вами в течение 15 минут.</p>
              </div>
            ) : (
              <div className="space-y-4">
                <DarkField label="Имя"><Input required className="bg-white/5 border-white/10 text-on-dark" /></DarkField>
                <DarkField label="Телефон"><Input required type="tel" className="bg-white/5 border-white/10 text-on-dark" /></DarkField>
                <DarkField label="Страна авто">
                  <Select>
                    <SelectTrigger className="bg-white/5 border-white/10 text-on-dark"><SelectValue placeholder="Выберите страну" /></SelectTrigger>
                    <SelectContent>
                      {["Корея", "Китай", "США", "Не определился"].map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </DarkField>
                <DarkField label="Бюджет, USD"><Input type="number" placeholder="например, 25000" className="bg-white/5 border-white/10 text-on-dark" /></DarkField>
                <DarkField label="Комментарий"><Textarea rows={4} className="bg-white/5 border-white/10 text-on-dark" /></DarkField>
                <Button type="submit" variant="hero" size="lg" className="w-full">Получить консультацию</Button>
              </div>
            )}
          </form>
        </div>
      </div>
    </section>
  );
};

const Info = ({ icon: Icon, title, children }: { icon: any; title: string; children: React.ReactNode }) => (
  <div className="flex items-start gap-4">
    <div className="w-11 h-11 rounded-xl bg-accent/15 text-accent flex items-center justify-center shrink-0">
      <Icon className="w-5 h-5" />
    </div>
    <div>
      <div className="text-on-dark/55 text-xs uppercase tracking-widest">{title}</div>
      <div className="text-on-dark font-semibold">{children}</div>
    </div>
  </div>
);

const DarkField = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="space-y-2">
    <Label className="text-on-dark/80 text-sm">{label}</Label>
    {children}
  </div>
);