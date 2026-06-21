import { motion } from "framer-motion";
import { Star } from "lucide-react";
import { MobileCardSlider } from "@/components/site/MobileCardSlider";

const reviews = [
  { name: "Алексей", city: "Минск", car: "Hyundai Palisade из Кореи", text: "Заказал Palisade — получил полный отчет на каждом этапе. Цена под ключ совпала с расчетом до доллара." },
  { name: "Дмитрий", city: "Варшава", car: "Tesla Model Y из США", text: "Привезли Tesla с аукциона. Машина в идеале, документы оформили быстро. Сэкономил около $7000." },
  { name: "Сергей", city: "Алматы", car: "Zeekr 001 из Китая", text: "Отличный сервис. Менеджер на связи 24/7, предложили несколько вариантов, выбрал — и через 5 недель забрал авто." },
  { name: "Ирина", city: "Ташкент", car: "Kia Sorento из Кореи", text: "Очень переживала, но всё прозрачно: договор, отчеты, видео. Машина пришла лучше, чем ожидала." },
];

export const Reviews = () => (
  <section className="bg-secondary/40 py-10 sm:py-12 lg:py-16">
    <div className="container">
      <div className="mb-6 max-w-3xl sm:mb-8">
        <div className="mb-3 text-xs uppercase tracking-[0.3em] text-accent sm:mb-4">Отзывы</div>
        <h2 className="text-balance text-2xl font-bold sm:text-3xl lg:text-5xl">Что говорят клиенты</h2>
      </div>

      <MobileCardSlider desktopClassName="gap-5 sm:grid-cols-2 lg:grid-cols-4" slideClassName="basis-[90%] sm:basis-[72%]">
        {reviews.map((r, i) => (
          <motion.div
            key={r.name}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5, delay: i * 0.08 }}
            className="flex h-full flex-col rounded-3xl border border-border bg-card p-5 transition-shadow duration-200 ease-out hover:shadow-card sm:p-6"
          >
            <div className="mb-3 flex gap-0.5 text-accent sm:mb-4">
              {[...Array(5)].map((_, j) => (
                <Star key={j} className="h-4 w-4 fill-current" />
              ))}
            </div>
            <p className="mb-4 flex-1 text-sm leading-relaxed text-foreground/85 sm:mb-5">«{r.text}»</p>
            <div className="border-t border-border pt-4">
              <div className="font-semibold">{r.name}</div>
              <div className="text-xs text-muted-foreground">
                {r.city} • {r.car}
              </div>
            </div>
          </motion.div>
        ))}
      </MobileCardSlider>
    </div>
  </section>
);
