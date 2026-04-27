import { motion } from "framer-motion";
import hero from "@/assets/hero.jpg";
import logo from "@/assets/logo.jpg";
import { Button } from "@/components/ui/button";
import { ShieldCheck, Truck, Calculator, UserCheck, ArrowRight } from "lucide-react";

const badges = [
  { icon: ShieldCheck, label: "Проверка истории авто" },
  { icon: Truck, label: "Доставка под ключ" },
  { icon: Calculator, label: "Прозрачный расчет" },
  { icon: UserCheck, label: "Персональный менеджер" },
];

export const Hero = () => {
  return (
    <section id="home" className="relative min-h-screen bg-surface-dark overflow-hidden pt-20">
      <img
        src={hero}
        alt="Премиальные автомобили из Кореи, Китая и США"
        className="absolute inset-0 w-full h-full object-cover opacity-60"
        width={1920}
        height={1080}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-black/40" />
      <div className="absolute inset-0 bg-radial-gold opacity-70" />

      <div className="container relative z-10 pt-16 pb-20 lg:pt-24">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl"
        >
          <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 backdrop-blur-md rounded-full px-4 py-2 text-on-dark/80 text-xs uppercase tracking-[0.25em] mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse-soft" />
            Импорт автомобилей под ключ
          </div>

          <h1 className="text-on-dark text-4xl sm:text-5xl lg:text-7xl font-bold leading-[1.05] text-balance">
            Авто из <span className="text-accent">Кореи</span>, <span className="text-accent">Китая</span> и{" "}
            <span className="text-accent">США</span> под ключ по выгодной цене
          </h1>

          <p className="mt-6 text-lg lg:text-xl text-on-dark/75 max-w-2xl text-balance">
            Подберем, проверим, выкупим, доставим и оформим автомобиль с полной прозрачностью по
            стоимости и срокам.
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <Button asChild variant="hero" size="xl">
              <a href="#calculator">Рассчитать стоимость <ArrowRight /></a>
            </Button>
            <Button asChild variant="darkOutline" size="xl">
              <a href="#contacts">Получить подбор авто</a>
            </Button>
          </div>

          <div className="mt-14 grid grid-cols-2 lg:grid-cols-4 gap-3">
            {badges.map((b, i) => (
              <motion.div
                key={b.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 + i * 0.1 }}
                className="flex items-center gap-3 bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl p-4"
              >
                <div className="w-10 h-10 rounded-xl bg-accent/15 text-accent flex items-center justify-center">
                  <b.icon className="w-5 h-5" />
                </div>
                <span className="text-on-dark/85 text-sm font-medium">{b.label}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="hidden lg:flex absolute right-10 top-32 flex-col items-center gap-3"
        >
          <img src={logo} alt="" className="w-24 h-24 rounded-2xl object-cover shadow-elevated" />
          <div className="text-on-dark/70 text-xs uppercase tracking-[0.3em]">PK Motors</div>
        </motion.div>
      </div>
    </section>
  );
};