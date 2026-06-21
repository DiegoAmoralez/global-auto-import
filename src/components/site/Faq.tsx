import { MessageCircleQuestion } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { cn } from "@/lib/utils";
import { FAQ_ITEMS } from "@/lib/site/faqContent";

type FaqProps = {
  variant?: "page" | "embedded";
};

export const Faq = ({ variant = "embedded" }: FaqProps) => {
  const isPage = variant === "page";

  return (
    <section
      id={isPage ? undefined : "faq"}
      className={cn(
        "border-y border-border/60 bg-gradient-to-b from-secondary/25 via-background to-background",
        isPage ? "py-10 sm:py-12 lg:py-16" : "py-10 lg:py-12",
      )}
    >
      <div className="container max-w-6xl">
        <div className="mb-6 flex flex-col gap-4 sm:mb-7 sm:flex-row sm:items-end sm:justify-between lg:mb-8">
          <div className="max-w-xl">
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">
              <MessageCircleQuestion className="h-3.5 w-3.5" aria-hidden />
              FAQ
            </div>
            <h2
              className={cn(
                "text-balance font-bold tracking-tight",
                isPage ? "text-3xl sm:text-4xl lg:text-5xl" : "text-2xl sm:text-3xl lg:text-4xl",
              )}
            >
              Вопросы, которые задают чаще всего
            </h2>
            <p className="mt-2 text-sm text-muted-foreground sm:text-[15px] lg:text-base">
              Коротко по срокам, деньгам и процессу — раскройте только нужное.
            </p>
          </div>
          <p className="shrink-0 text-xs font-medium tabular-nums text-muted-foreground sm:text-right">
            {FAQ_ITEMS.length} ответов
          </p>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card/80 p-2 shadow-soft backdrop-blur-sm sm:p-3 lg:rounded-3xl">
          <Accordion
            type="single"
            collapsible
            className="grid grid-cols-1 gap-1.5 lg:grid-cols-2 lg:gap-x-2 lg:gap-y-1"
          >
            {FAQ_ITEMS.map((f, i) => (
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
};
