import { motion } from "framer-motion";
import { BadgeCheck, Coins, Zap } from "lucide-react";
import benefitsBackground from "@/assets/benefits-background.png";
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
  <section className="relative overflow-hidden bg-[#F7F6F5] py-11 sm:py-12 lg:py-14">
    <img
      src={benefitsBackground}
      alt=""
      aria-hidden
      loading="lazy"
      decoding="async"
      className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.35]"
    />
    <div className="pointer-events-none absolute inset-0 bg-[#F7F6F5]/72" aria-hidden />

    <div className="relative z-10 mx-auto w-full max-w-[1352px] px-4 sm:px-8 lg:px-[74px]">
      <div className="mb-8 max-w-3xl sm:mb-10">
        <div className="mb-3 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6B6B6B] sm:mb-4 sm:text-xs">
          <span className="h-px w-8 bg-accent sm:w-10" aria-hidden />
          Почему PKMOTORS
        </div>
        <h2 className="max-w-[18ch] text-balance text-[1.75rem] font-extrabold leading-[1.06] tracking-[-0.03em] text-[#111111] sm:max-w-none sm:text-4xl lg:text-[3.15rem]">
          Преимущества, которые видно по цене и сервису
        </h2>
      </div>

      <MobileCardSlider desktopClassName="gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6" breakpoint="md">
        {items.map((it, i) => (
          <motion.div
            key={it.title}
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.4, delay: i * 0.05, ease: "easeOut" }}
            className="group h-full rounded-2xl border border-black/[0.06] bg-[#FAFAFA] p-6 transition-transform duration-200 ease-out hover:-translate-y-1 sm:p-7"
          >
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#F4E7C8] text-accent transition-colors duration-200 ease-out group-hover:bg-gradient-gold group-hover:text-accent-foreground">
              <it.icon className="h-6 w-6" aria-hidden />
            </div>
            <h3 className="mb-2 text-xl font-bold text-[#111111]">{it.title}</h3>
            <p className="text-[0.95rem] leading-relaxed text-[#6F6F6F]">{it.desc}</p>
          </motion.div>
        ))}
      </MobileCardSlider>
    </div>
  </section>
);
