import { motion } from "framer-motion";
import { TrendingDown, ShieldCheck, Globe2, Calculator, LifeBuoy, Camera } from "lucide-react";
import { MobileCardSlider } from "@/components/site/MobileCardSlider";

const items = [
  { icon: TrendingDown, title: "Цена ниже рынка", desc: "Прямой выкуп с аукционов и площадок без посредников." },
  { icon: ShieldCheck, title: "Проверенные автомобили", desc: "История, документы, фото и видео осмотр до покупки." },
  { icon: Globe2, title: "5 направлений импорта", desc: "Корея, Китай, США, Европа и ОАЭ: подбираем новые авто и машины с пробегом." },
  { icon: Calculator, title: "Полный расчет до покупки", desc: "Вы знаете итоговую цену под ключ заранее." },
  { icon: LifeBuoy, title: "Поддержка на каждом этапе", desc: "Менеджер сопровождает от заявки до выдачи." },
  { icon: Camera, title: "Фото/видео отчет", desc: "Реальные материалы с площадки перед выкупом." },
];

export const Benefits = () => (
  <section className="bg-background py-10 sm:py-12 lg:py-16">
    <div className="container">
      <div className="mb-6 max-w-3xl sm:mb-8">
        <div className="mb-3 text-xs uppercase tracking-[0.3em] text-accent sm:mb-4">Почему PKMOTORS</div>
        <h2 className="text-balance text-2xl font-bold sm:text-3xl lg:text-5xl">
          Преимущества, которые видно по цене и сервису
        </h2>
      </div>

      <MobileCardSlider desktopClassName="gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((it, i) => (
          <motion.div
            key={it.title}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5, delay: i * 0.06 }}
            className="group relative h-full rounded-3xl border border-border bg-card p-5 transition-all duration-200 ease-out hover:border-accent/50 hover:shadow-card sm:p-7"
          >
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-accent/10 text-accent transition-all duration-200 ease-out group-hover:bg-gradient-gold group-hover:text-accent-foreground sm:mb-5 sm:h-12 sm:w-12">
              <it.icon className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <h3 className="mb-2 text-lg font-bold sm:text-xl">{it.title}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">{it.desc}</p>
          </motion.div>
        ))}
      </MobileCardSlider>
    </div>
  </section>
);
