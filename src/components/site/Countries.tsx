import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import korea from "@/assets/country-korea.jpg";
import china from "@/assets/country-china.jpg";
import usa from "@/assets/country-usa.jpg";
import { Button } from "@/components/ui/button";

const countries = [
  {
    id: "korea",
    flag: "🇰🇷",
    name: "Авто из Кореи",
    img: korea,
    desc: "Отличный выбор свежих автомобилей с прозрачной историей, хорошей комплектацией и привлекательной ценой.",
    brands: ["Hyundai", "Kia", "Genesis", "SsangYong", "Электромобили"],
  },
  {
    id: "china",
    flag: "🇨🇳",
    name: "Авто из Китая",
    img: china,
    desc: "Современные электромобили и гибриды с богатой комплектацией, актуальным дизайном и высокой технологичностью.",
    brands: ["Zeekr", "Li Auto", "BYD", "Geely", "Voyah"],
  },
  {
    id: "usa",
    flag: "🇺🇸",
    name: "Авто из США",
    img: usa,
    desc: "Широкий выбор авто с аукционов, возможность покупки по выгодной цене, включая премиальные и редкие модели.",
    brands: ["Tesla", "BMW", "Mercedes-Benz", "Ford", "Toyota"],
  },
];

export const Countries = () => (
  <section className="py-24 lg:py-32 bg-surface-dark">
    <div className="container">
      <div className="max-w-3xl mb-14">
        <div className="text-accent text-xs uppercase tracking-[0.3em] mb-4">Страны импорта</div>
        <h2 className="text-on-dark text-4xl lg:text-5xl font-bold text-balance">
          Три рынка — одна команда под ключ
        </h2>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {countries.map((c, i) => (
          <motion.div
            key={c.id}
            id={c.id}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6, delay: i * 0.1 }}
            className="group bg-surface-elevated border border-white/5 rounded-3xl overflow-hidden hover:border-accent/40 transition-all"
          >
            <div className="relative h-56 overflow-hidden">
              <img src={c.img} alt={c.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
              <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-md border border-white/10 rounded-full px-3 py-1.5 text-2xl">
                {c.flag}
              </div>
              <h3 className="absolute bottom-4 left-5 text-on-dark text-2xl font-bold">{c.name}</h3>
            </div>
            <div className="p-6">
              <p className="text-on-dark/70 mb-5">{c.desc}</p>
              <div className="flex flex-wrap gap-2 mb-6">
                {c.brands.map((b) => (
                  <span key={b} className="text-xs px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-on-dark/85">
                    {b}
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <Button asChild variant="hero" size="sm" className="flex-1">
                  <a href="#cars">Смотреть <ArrowRight /></a>
                </Button>
                <Button asChild variant="darkOutline" size="sm" className="flex-1">
                  <a href="#calculator">Рассчитать</a>
                </Button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);