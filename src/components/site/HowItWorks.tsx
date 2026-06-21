import { motion } from "framer-motion";
import { ClipboardList, Search, ShieldCheck, CreditCard, Ship, Key } from "lucide-react";
import { MobileCardSlider } from "@/components/site/MobileCardSlider";

const steps = [
  { icon: ClipboardList, title: "Заявка", desc: "Оставьте заявку или используйте калькулятор." },
  { icon: Search, title: "Подбор", desc: "Менеджер подбирает авто под бюджет и пожелания." },
  { icon: ShieldCheck, title: "Проверка", desc: "История, документы, аукционные данные, фото и видео." },
  { icon: CreditCard, title: "Выкуп", desc: "Помогаем с покупкой и оплатой автомобиля." },
  { icon: Ship, title: "Доставка", desc: "Морская и наземная логистика из Кореи, Китая, США." },
  { icon: Key, title: "Оформление и выдача", desc: "Таможня, сертификация, документы и передача." },
];

export const HowItWorks = () => (
  <section id="how" className="bg-background py-10 sm:py-12 lg:py-16">
    <div className="container">
      <div className="mb-6 max-w-3xl sm:mb-8">
        <div className="mb-3 text-xs uppercase tracking-[0.3em] text-accent sm:mb-4">Как мы работаем</div>
        <h2 className="text-balance text-2xl font-bold sm:text-3xl lg:text-5xl">6 шагов от заявки до ключей</h2>
      </div>

      <MobileCardSlider desktopClassName="gap-5 md:grid-cols-2 lg:grid-cols-3">
        {steps.map((s, i) => (
          <motion.div
            key={s.title}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: i * 0.07 }}
            className="relative h-full rounded-3xl border border-border bg-card p-5 transition-colors duration-200 ease-out hover:border-accent/40 sm:p-7"
          >
            <div className="absolute right-5 top-5 text-4xl font-bold text-accent/15 sm:text-5xl">0{i + 1}</div>
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-gold text-accent-foreground shadow-gold sm:mb-5 sm:h-12 sm:w-12">
              <s.icon className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <h3 className="mb-2 text-lg font-bold sm:text-xl">{s.title}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">{s.desc}</p>
          </motion.div>
        ))}
      </MobileCardSlider>
    </div>
  </section>
);
