import { motion } from "framer-motion";
import { Star } from "lucide-react";

const reviews = [
  { name: "Алексей", city: "Минск", car: "Hyundai Palisade из Кореи", text: "Заказал Palisade — получил полный отчет на каждом этапе. Цена под ключ совпала с расчетом до доллара." },
  { name: "Дмитрий", city: "Варшава", car: "Tesla Model Y из США", text: "Привезли Tesla с аукциона. Машина в идеале, документы оформили быстро. Сэкономил около $7000." },
  { name: "Сергей", city: "Алматы", car: "Zeekr 001 из Китая", text: "Отличный сервис. Менеджер на связи 24/7, предложили несколько вариантов, выбрал — и через 5 недель забрал авто." },
  { name: "Ирина", city: "Ташкент", car: "Kia Sorento из Кореи", text: "Очень переживала, но всё прозрачно: договор, отчеты, видео. Машина пришла лучше, чем ожидала." },
];

export const Reviews = () => (
  <section className="py-24 lg:py-32 bg-secondary/40">
    <div className="container">
      <div className="max-w-3xl mb-14">
        <div className="text-accent text-xs uppercase tracking-[0.3em] mb-4">Отзывы</div>
        <h2 className="text-4xl lg:text-5xl font-bold text-balance">Что говорят клиенты</h2>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {reviews.map((r, i) => (
          <motion.div
            key={r.name}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5, delay: i * 0.08 }}
            className="bg-card border border-border rounded-3xl p-6 hover:shadow-card transition-shadow"
          >
            <div className="flex gap-0.5 text-accent mb-4">
              {[...Array(5)].map((_, j) => <Star key={j} className="w-4 h-4 fill-current" />)}
            </div>
            <p className="text-foreground/85 text-sm leading-relaxed mb-5">«{r.text}»</p>
            <div className="border-t border-border pt-4">
              <div className="font-semibold">{r.name}</div>
              <div className="text-xs text-muted-foreground">{r.city} • {r.car}</div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);