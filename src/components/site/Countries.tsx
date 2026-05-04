import type { MouseEvent } from "react";
import { motion } from "framer-motion";
import { AnimatedLink } from "@/components/site/AnimatedLink";
import { ArrowRight, MapPin } from "lucide-react";
import korea from "@/assets/country-korea.jpg";
import china from "@/assets/country-china.jpg";
import usa from "@/assets/country-usa.jpg";
import europe from "@/assets/car-bmw.jpg";
import uae from "@/assets/hero.jpg";
import { Button } from "@/components/ui/button";
import { scrollToAnchorCentered } from "@/lib/scrollAnchor";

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
  {
    id: "europe",
    flagCode: "eu",
    name: "Авто из Европы",
    img: europe,
    desc: "Новые и б/у автомобили от дилеров и проверенных площадок: премиум, универсалы, дизельные версии и редкие комплектации.",
    brands: ["BMW", "Mercedes-Benz", "Audi", "Volvo", "Porsche"],
  },
  {
    id: "uae",
    flagCode: "ae",
    name: "Авто из ОАЭ",
    img: uae,
    desc: "Свежие автомобили, SUV и премиум-комплектации из шоурумов и дилерских складов с быстрым резервом.",
    brands: ["Toyota", "Lexus", "BMW", "Mercedes-Benz", "Range Rover"],
  },
];

export const Countries = () => {
  const handleMinskSelectionClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    if (!scrollToAnchorCentered("#contacts", "smooth")) return;
    window.history.pushState(null, "", "/#contacts");
  };

  return (
    <section className="bg-surface-dark py-12 lg:py-16">
      <div className="container">
        <div className="mb-8 max-w-3xl">
          <div className="max-w-3xl">
            <div className="mb-4 text-xs uppercase tracking-[0.3em] text-accent">Страны импорта</div>
            <h2 className="text-balance text-4xl font-bold text-on-dark lg:text-5xl">
              Выберите направление, а расчет мы соберем под ваш бюджет
            </h2>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-6 xl:items-stretch">
          {countries.map((c, i) => (
            <motion.article
              key={c.id}
              id={c.id}
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.38, delay: i * 0.05, ease: "easeOut" }}
              className="group/card flex h-full flex-col overflow-hidden rounded-3xl border border-white/5 bg-surface-elevated transition-all duration-300 ease-out hover:-translate-y-1 hover:border-accent/40 xl:col-span-2"
            >
              <div className="relative h-56 shrink-0 overflow-hidden">
                <img src={c.img} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" aria-hidden />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
                <div className="absolute left-4 top-4 flex items-center justify-center rounded-xl bg-black/55 px-2 py-1.5 shadow-soft ring-1 ring-white/15 backdrop-blur-md">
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
                <h3 className="absolute bottom-4 left-5 pr-5 text-2xl font-bold text-on-dark">{c.name}</h3>
              </div>
              <div className="flex flex-1 flex-col gap-5 p-6">
                <p className="shrink-0 text-on-dark/70">{c.desc}</p>
                <div className="flex min-h-0 flex-1 flex-col gap-2">
                  <div className="flex min-h-0 flex-1 flex-wrap content-start gap-2">
                    {c.brands.map((b) => (
                      <span key={b} className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-on-dark/85">
                        {b}
                      </span>
                    ))}
                  </div>
                  <p className="text-xs leading-relaxed text-on-dark/55">И другие марки — подберём под ваш запрос.</p>
                </div>
                <div className="shrink-0 pt-1">
                  <Button
                    asChild
                    variant="hero"
                    size="default"
                    className="group/btn h-12 w-full px-6 shadow-soft transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-gold active:scale-[0.98] active:duration-150 active:ease-in"
                  >
                    <AnimatedLink
                      to={`/${c.id}`}
                      className="inline-flex w-full items-center justify-center gap-2 text-center font-semibold"
                    >
                      <span>Смотреть</span>
                      <ArrowRight
                        className="h-4 w-4 shrink-0 transition-transform duration-300 ease-out group-hover/btn:translate-x-1"
                        aria-hidden
                      />
                    </AnimatedLink>
                  </Button>
                </div>
              </div>
            </motion.article>
          ))}
          <motion.article
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.38, delay: countries.length * 0.05, ease: "easeOut" }}
            className="flex h-full flex-col justify-between rounded-3xl border border-accent/25 bg-[linear-gradient(135deg,rgba(255,255,255,0.1),rgba(255,255,255,0.035))] p-6 shadow-elevated xl:col-span-2"
          >
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.22em] text-accent">
                <MapPin className="h-4 w-4" aria-hidden />
                Минск
              </div>
              <h3 className="text-balance text-2xl font-bold text-on-dark">
                Подобрать б/у или новое авто в Минске
              </h3>
              <p className="mt-3 text-sm leading-6 text-on-dark/65">
                Сравним наличие в Минске, ближайшие поставки и зарубежные площадки. Покажем, где покупка получается разумнее по цене, срокам и рискам.
              </p>
              <div className="mt-5 grid gap-2 text-sm text-on-dark/75">
                {["Проверка истории и документов до оплаты", "Расчет полной цены с доставкой и оформлением", "Подбор новых авто и машин с пробегом"].map((item) => (
                  <div key={item} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5">
                    {item}
                  </div>
                ))}
              </div>
            </div>
            <Button
              asChild
              variant="hero"
              size="default"
              className="mt-6 h-12 w-full px-6 shadow-soft transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-gold active:scale-[0.98] active:duration-150 active:ease-in"
            >
              <a href="#contacts" className="inline-flex w-full items-center justify-center font-semibold" onClick={handleMinskSelectionClick}>
                Подобрать авто
              </a>
            </Button>
          </motion.article>
        </div>
      </div>
    </section>
  );
};