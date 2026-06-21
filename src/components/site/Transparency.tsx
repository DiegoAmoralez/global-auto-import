import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";

const items = [
  "Прозрачная структура стоимости",
  "Без скрытых платежей",
  "Регулярные обновления статуса",
  "Фото- и видеоотчеты",
  "Работа по договору",
  "Поддержка до выдачи авто",
];

export const Transparency = () => (
  <section className="relative overflow-hidden bg-surface-dark py-10 sm:py-12 lg:py-16">
    <div className="absolute inset-0 bg-radial-gold opacity-40" />
    <div className="container relative">
      <div className="grid lg:grid-cols-2 gap-8 items-center">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="text-accent text-xs uppercase tracking-[0.3em] mb-4">Прозрачность</div>
          <h2 className="text-balance text-2xl font-bold text-on-dark sm:text-3xl lg:text-5xl">
            Вы всегда понимаете, за что платите
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-on-dark/70 sm:mt-5 sm:text-base lg:text-lg">
            Мы открыто показываем все этапы расходов, документы и статусы. Никаких скрытых строк в счете.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 gap-3">
          {items.map((it, i) => (
            <motion.div
              key={it}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.07 }}
              className="flex items-start gap-3 bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl p-5"
            >
              <CheckCircle2 className="w-5 h-5 text-accent shrink-0 mt-0.5" />
              <span className="text-on-dark/90">{it}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  </section>
);