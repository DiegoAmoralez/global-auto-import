import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import korea from "@/assets/country-korea.jpg";
import china from "@/assets/country-china.jpg";
import usa from "@/assets/country-usa.jpg";
import { Button } from "@/components/ui/button";

const countries = [
  {
    id: "korea",
    flagCode: "kr",
    name: "Авто из Кореи",
    img: korea,
    desc: "Отличный выбор свежих автомобилей с прозрачной историей, хорошей комплектацией и привлекательной ценой.",
    brands: ["Hyundai", "Kia", "Genesis", "SsangYong", "Электромобили"],
  },
  {
    id: "china",
    flagCode: "cn",
    name: "Авто из Китая",
    img: china,
    desc: "Современные электромобили и гибриды с богатой комплектацией, актуальным дизайном и высокой технологичностью.",
    brands: ["Zeekr", "Li Auto", "BYD", "Geely", "Voyah"],
  },
  {
    id: "usa",
    flagCode: "us",
    name: "Авто из США",
    img: usa,
    desc: "Широкий выбор авто с аукционов, возможность покупки по выгодной цене, включая премиальные и редкие модели.",
    brands: ["Tesla", "BMW", "Mercedes-Benz", "Ford", "Toyota"],
  },
];

export const Countries = () => (
  <section className="py-12 lg:py-16 bg-surface-dark">
    <div className="container">
      <div className="max-w-3xl mb-8">
        <div className="text-accent text-xs uppercase tracking-[0.3em] mb-4">Страны импорта</div>
        <h2 className="text-on-dark text-4xl lg:text-5xl font-bold text-balance">
          Три рынка — одна команда под ключ
        </h2>
      </div>

      <div className="grid gap-6 lg:grid-cols-3 lg:items-stretch">
        {countries.map((c, i) => (
          <motion.div
            key={c.id}
            id={c.id}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6, delay: i * 0.1 }}
            className="group flex h-full flex-col overflow-hidden rounded-3xl border border-white/5 bg-surface-elevated transition-all hover:border-accent/40"
          >
            <div className="relative h-56 shrink-0 overflow-hidden">
              <img src={c.img} alt={c.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
              <div className="absolute top-4 left-4 flex items-center justify-center rounded-xl bg-black/50 px-2 py-1.5 shadow-soft ring-1 ring-white/15 backdrop-blur-md">
                <img
                  src={`https://flagcdn.com/${c.flagCode}.svg`}
                  alt=""
                  width={36}
                  height={27}
                  loading="lazy"
                  decoding="async"
                  className="h-6 w-9 rounded-[4px] object-cover shadow-sm"
                  aria-hidden
                />
              </div>
              <h3 className="absolute bottom-4 left-5 text-on-dark text-2xl font-bold">{c.name}</h3>
            </div>
            <div className="flex flex-1 flex-col gap-5 p-6">
              <p className="shrink-0 text-on-dark/70">{c.desc}</p>
              <div className="flex min-h-0 flex-1 flex-wrap content-start gap-2">
                {c.brands.map((b) => (
                  <span key={b} className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-on-dark/85">
                    {b}
                  </span>
                ))}
              </div>
              <div className="flex shrink-0 gap-2 pt-1">
                <Button asChild variant="hero" size="sm" className="flex-1 transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.98]">
                  <Link to={`/${c.id}`} className="inline-flex items-center justify-center gap-1">
                    Смотреть <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                </Button>
                <Button asChild variant="darkOutline" size="sm" className="flex-1 transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.98]">
                  <Link to="/calculator">Рассчитать</Link>
                </Button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);