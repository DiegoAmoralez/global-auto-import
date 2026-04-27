import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const faqs = [
  { q: "Сколько занимает доставка авто?", a: "В среднем 25–60 дней в зависимости от страны и логистики. Корея и Китай — быстрее, США — дольше." },
  { q: "Можно ли заранее узнать полную стоимость?", a: "Да. После выбора конкретного авто менеджер дает точный расчет под ключ с учетом курса и услуг." },
  { q: "Какие авто выгоднее везти из Кореи?", a: "Hyundai, Kia, Genesis, гибриды и электромобили — оптимальное соотношение цены и состояния." },
  { q: "Какие авто выгоднее везти из Китая?", a: "Электромобили и гибриды Zeekr, Li Auto, BYD, Voyah — современные технологии по выгодной цене." },
  { q: "Какие авто выгоднее везти из США?", a: "Tesla, BMW, Mercedes-Benz, Ford — особенно через аукционы Copart и IAAI." },
  { q: "Можно ли заказать электромобиль?", a: "Да, мы регулярно привозим Tesla, Zeekr, BYD, Hyundai Ioniq и другие EV." },
  { q: "Вы помогаете с растаможкой?", a: "Да, оформление таможни и сертификация входят в услугу под ключ." },
  { q: "Что входит в услугу «под ключ»?", a: "Подбор, проверка, выкуп, доставка, таможня, сертификация, документы и передача авто." },
  { q: "Как происходит оплата?", a: "Поэтапная оплата по договору. Без предоплаты за авто, которое еще не выбрано." },
  { q: "Можно ли отказаться от авто после проверки?", a: "Да, если по результатам проверки авто не соответствует ожиданиям — мы подбираем другой вариант." },
];

export const Faq = () => (
  <section className="py-24 lg:py-32 bg-background">
    <div className="container max-w-4xl">
      <div className="mb-14">
        <div className="text-accent text-xs uppercase tracking-[0.3em] mb-4">FAQ</div>
        <h2 className="text-4xl lg:text-5xl font-bold text-balance">Частые вопросы</h2>
      </div>
      <Accordion type="single" collapsible className="space-y-3">
        {faqs.map((f, i) => (
          <AccordionItem
            key={i}
            value={`item-${i}`}
            className="bg-card border border-border rounded-2xl px-6 data-[state=open]:border-accent/50 transition-colors"
          >
            <AccordionTrigger className="text-left font-semibold hover:no-underline py-5">
              {f.q}
            </AccordionTrigger>
            <AccordionContent className="text-muted-foreground pb-5">{f.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  </section>
);