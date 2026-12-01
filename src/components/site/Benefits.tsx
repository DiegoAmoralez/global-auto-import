import { motion } from "framer-motion";
import { BadgeCheck, Coins, Zap } from "lucide-react";
import { MobileCardSlider } from "@/components/site/MobileCardSlider";

const items = [
  {
    icon: Coins,
    title: "Честная цена",
    desc: "Фиксируем полную стоимость до выкупа без скрытых платежей",
  },
  {
    icon: BadgeCheck,
    title: "Надежные авто",
    desc: "Тщательная проверка истории, состояния и юридической чистоты",
  },
  {
    icon: Zap,
    title: "Сервис под ключ",
    desc: "От подбора и выкупа до доставки, оформления и выдачи авто",
  },
];

export const Benefits = () => (
  <section className="bg-[#F7F7F5] py-12 sm:py-14 lg:py-20">
    <div className="container">
      <div className="mb-8 max-w-3xl sm:mb-10">
        <div className="mb-3 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#6B6B6B] sm:mb-4 sm:text-xs">
          <span className="h-px w-7 bg-accent sm:w-9" aria-hidden />
          Почему PKMOTORS
        </div>
        <h2 className="text-balance text-[1.7rem] font-bold leading-tight text-[#1A1A1A] sm:text-3xl lg:text-[2.65rem] lg:leading-[1.15]">
          Преимущества, которые видно по цене и сервису
        </h2>
      </div>

      <MobileCardSlider desktopClassName="gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6" breakpoint="md">
        {items.map((it, i) => (
          <motion.div
            key={it.title}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.45, delay: i * 0.06, ease: "easeOut" }}
            className="group h-full rounded-[1.35rem] border border-black/[0.04] bg-white p-6 shadow-[0_18px_50px_-28px_rgba(0,0,0,0.28)] transition-transform duration-200 ease-out hover:-translate-y-1 sm:p-7"
          >
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F4E7C8] text-[#C48A2A] transition-colors duration-200 ease-out group-hover:bg-gradient-gold group-hover:text-accent-foreground">
              <it.icon className="h-6 w-6" aria-hidden />
            </div>
            <h3 className="mb-2 text-xl font-bold text-[#171717]">{it.title}</h3>
            <p className="text-[0.95rem] leading-relaxed text-[#6F6F6F]">{it.desc}</p>
          </motion.div>
        ))}
      </MobileCardSlider>
    </div>
  </section>
);
