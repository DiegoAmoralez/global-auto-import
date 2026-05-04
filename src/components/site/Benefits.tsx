import { motion } from "framer-motion";
import { TrendingDown, ShieldCheck, Globe2, Calculator, LifeBuoy, Camera } from "lucide-react";

const items = [
  { icon: TrendingDown, title: "Цена ниже рынка", desc: "Прямой выкуп с аукционов и площадок без посредников." },
  { icon: ShieldCheck, title: "Проверенные автомобили", desc: "История, документы, фото и видео осмотр до покупки." },
  { icon: Globe2, title: "5 направлений импорта", desc: "Корея, Китай, США, Европа и ОАЭ: подбираем новые авто и машины с пробегом." },
  { icon: Calculator, title: "Полный расчет до покупки", desc: "Вы знаете итоговую цену под ключ заранее." },
  { icon: LifeBuoy, title: "Поддержка на каждом этапе", desc: "Менеджер сопровождает от заявки до выдачи." },
  { icon: Camera, title: "Фото/видео отчет", desc: "Реальные материалы с площадки перед выкупом." },
];

export const Benefits = () => (
  <section className="py-12 lg:py-16 bg-background">
    <div className="container">
      <div className="max-w-3xl mb-8">
        <div className="text-accent text-xs uppercase tracking-[0.3em] mb-4">Почему PK Motors</div>
        <h2 className="text-4xl lg:text-5xl font-bold text-balance">Преимущества, которые видно по цене и сервису</h2>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((it, i) => (
          <motion.div
            key={it.title}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5, delay: i * 0.06 }}
            className="group relative bg-card border border-border rounded-3xl p-7 hover:border-accent/50 hover:shadow-card transition-all"
          >
            <div className="w-12 h-12 rounded-2xl bg-accent/10 text-accent flex items-center justify-center mb-5 group-hover:bg-gradient-gold group-hover:text-accent-foreground transition-all">
              <it.icon className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-2">{it.title}</h3>
            <p className="text-muted-foreground">{it.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);