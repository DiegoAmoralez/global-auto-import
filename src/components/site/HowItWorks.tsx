import { motion } from "framer-motion";
import { ClipboardList, Search, ShieldCheck, CreditCard, Ship, Key } from "lucide-react";

const steps = [
  { icon: ClipboardList, title: "Заявка", desc: "Оставьте заявку или используйте калькулятор." },
  { icon: Search, title: "Подбор", desc: "Менеджер подбирает авто под бюджет и пожелания." },
  { icon: ShieldCheck, title: "Проверка", desc: "История, документы, аукционные данные, фото и видео." },
  { icon: CreditCard, title: "Выкуп", desc: "Помогаем с покупкой и оплатой автомобиля." },
  { icon: Ship, title: "Доставка", desc: "Морская и наземная логистика из Кореи, Китая, США." },
  { icon: Key, title: "Оформление и выдача", desc: "Таможня, сертификация, документы и передача." },
];

export const HowItWorks = () => (
  <section id="how" className="py-24 lg:py-32 bg-background">
    <div className="container">
      <div className="max-w-3xl mb-14">
        <div className="text-accent text-xs uppercase tracking-[0.3em] mb-4">Как мы работаем</div>
        <h2 className="text-4xl lg:text-5xl font-bold text-balance">6 шагов от заявки до ключей</h2>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {steps.map((s, i) => (
          <motion.div
            key={s.title}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: i * 0.07 }}
            className="relative bg-card border border-border rounded-3xl p-7 hover:border-accent/40 transition-colors"
          >
            <div className="absolute top-6 right-6 text-5xl font-bold text-accent/15">0{i + 1}</div>
            <div className="w-12 h-12 rounded-2xl bg-gradient-gold text-accent-foreground flex items-center justify-center mb-5 shadow-gold">
              <s.icon className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-2">{s.title}</h3>
            <p className="text-muted-foreground">{s.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);