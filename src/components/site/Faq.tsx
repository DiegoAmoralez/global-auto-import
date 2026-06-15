import { MessageCircleQuestion } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { cn } from "@/lib/utils";

const faqs = [
  { q: "Сколько занимает доставка?", a: "Обычно 25–60 дней: Корея и Китай чаще быстрее, США, Европа и ОАЭ зависят от маршрута и конкретной площадки." },
  { q: "Можно узнать полную цену заранее?", a: "Да. После выбора лота менеджер считает под ключ: курс, доставка, таможня, услуги — без скрытых строк." },
  { q: "Что входит в «под ключ»?", a: "Подбор, проверка, выкуп, доставка, таможня, сертификация, документы и передача авто." },
  { q: "Как проходит оплата?", a: "По этапам по договору. Предоплату за автомобиль, который ещё не выбран, не берём." },
  { q: "Помогаете с растаможкой?", a: "Да. Таможенное оформление и сертификация входят в сопровождение." },
  { q: "Можно заказать электромобиль?", a: "Да: Tesla, Zeekr, BYD, Hyundai Ioniq и другие EV — по вашему бюджету и срокам." },
  { q: "Вы делаете автоподбор под ключ?", a: "Да. Уточняем бюджет, задачи и ограничения, затем даём 3-5 вариантов с расчетом, рисками и понятной рекомендацией." },
  { q: "Помогаете выбрать б/у авто?", a: "Да. Смотрим пробег, историю, кузов, документы, фото и отчеты. Если риск высокий — честно отговариваем и ищем другой вариант." },
  { q: "Что выгодно везти из Кореи?", a: "Hyundai, Kia, Genesis, популярные гибриды и EV — часто лучшее сочетание цены и пробега." },
  { q: "Что выгодно из Китая?", a: "Zeekr, Li Auto, BYD, Voyah — актуальные электро и гибриды с богатой комплектацией." },
  { q: "Что выгодно из США?", a: "Tesla, BMW, Mercedes, Ford и др.; часто интересны лоты Copart / IAAI при грамотном осмотре." },
  { q: "Что выгодно везти из Европы?", a: "BMW, Mercedes-Benz, Audi, Volvo и Porsche — особенно когда нужна точная комплектация, сервисная история и аккуратная эксплуатация." },
  { q: "Что выгодно из ОАЭ?", a: "Новые и почти новые SUV, Lexus, Toyota, BMW, Mercedes-Benz и Range Rover с богатыми комплектациями." },
  { q: "Можно отказаться после проверки?", a: "Да. Если лот не совпал с ожиданиями — не выкупаем или подбираем другой вариант." },
  { q: "Как проверяете авто до выкупа?", a: "VIN‑отчёты, фото и видео с площадки, по договорённости — независимая инспекция. Важное согласуем до оплаты." },
  { q: "Нужен ли отдельный брокер?", a: "Нет. Мы ведём цепочку под ключ: договор, логистика, граница, документы — без поиска посредников с вашей стороны." },
  { q: "В каком виде приезжает машина?", a: "Чаще на эвакуаторе в согласованную точку. Условия приёмки и страхование груза обсуждаем заранее." },
  { q: "Есть кредит или лизинг?", a: "Прямого кредита у нас нет; подскажем банки и пакет документов под вашу заявку." },
  { q: "Какая гарантия на импортный подержанный авто?", a: "Заводскую гарантию не всегда переносят. Мы заранее описываем состояние и риски, без розовых обещаний." },
  { q: "Можно заказать запчасти до прибытия?", a: "Да. Поможем с совместимостью и доставкой комплекта к моменту выдачи авто." },
  { q: "Куда доставляете?", a: "Везём автомобили в Республику Беларусь. В калькуляторе и в расчёте менеджера учитываем доставку, таможню и документы под ключ." },
  { q: "Что если повредят при перевозке?", a: "Страхование груза и условия ответственности прописываем до отправки; при инциденте ведём коммуникацию с перевозчиком." },
];

export const Faq = () => (
  <section id="faq" className="border-y border-border/60 bg-gradient-to-b from-secondary/25 via-background to-background py-10 lg:py-12">
    <div className="container max-w-6xl">
      <div className="mb-6 flex flex-col gap-4 sm:mb-7 sm:flex-row sm:items-end sm:justify-between lg:mb-8">
        <div className="max-w-xl">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">
            <MessageCircleQuestion className="h-3.5 w-3.5" aria-hidden />
            FAQ
          </div>
          <h2 className="text-balance text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">Вопросы, которые задают чаще всего</h2>
          <p className="mt-2 text-sm text-muted-foreground lg:text-[15px]">Коротко по срокам, деньгам и процессу — раскройте только нужное.</p>
        </div>
        <p className="shrink-0 text-xs font-medium tabular-nums text-muted-foreground sm:text-right">
          {faqs.length} ответов
        </p>
      </div>

      <div className="rounded-2xl border border-border/80 bg-card/80 p-2 shadow-soft backdrop-blur-sm sm:p-3 lg:rounded-3xl">
        <Accordion type="single" collapsible className="grid grid-cols-1 gap-1.5 lg:grid-cols-2 lg:gap-x-2 lg:gap-y-1">
          {faqs.map((f, i) => (
            <AccordionItem
              key={f.q}
              value={`faq-${i}`}
              className={cn(
                "group/faq-item rounded-xl border-0 bg-background/60 transition-[box-shadow,background-color] duration-200 ease-out",
                "data-[state=open]:bg-card data-[state=open]:shadow-sm data-[state=open]:ring-1 data-[state=open]:ring-accent/25",
                "hover:bg-background",
              )}
            >
              <AccordionTrigger
                className={cn(
                  "gap-2 px-3 py-3 text-left text-sm font-semibold leading-snug hover:no-underline sm:px-3.5 sm:py-3",
                  "transition-colors duration-200 ease-out hover:text-accent sm:text-[15px]",
                  "data-[state=open]:text-foreground",
                )}
              >
                <span className="flex min-w-0 flex-1 items-start gap-2.5">
                  <span
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent/35 transition-colors duration-200 ease-out group-data-[state=open]/faq-item:bg-accent"
                    aria-hidden
                  />
                  <span>{f.q}</span>
                </span>
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                <p className="border-l-2 border-accent/25 pl-4 pr-3 pb-3 pt-0 text-xs leading-relaxed sm:text-[13px] sm:leading-relaxed">
                  {f.a}
                </p>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </div>
  </section>
);
