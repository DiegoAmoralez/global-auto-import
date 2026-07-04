import type { ReactNode } from "react";
import { AnimatedLink } from "@/components/site/AnimatedLink";
import { LegalContactBlock } from "@/components/site/LegalContactBlock";
import { LegalOperatorSummary, LegalParagraph } from "@/components/site/LegalParagraph";
import type { LegalDocument } from "@/lib/legal/types";
import { LEGAL_PATHS } from "@/lib/legal/routes";

export const LegalDocumentLayout = ({
  document,
  children,
}: {
  document: LegalDocument;
  children?: ReactNode;
}) => (
  <>
    <section className="relative overflow-hidden bg-surface-dark pb-8 pt-20 text-on-dark lg:pb-12 lg:pt-32">
      <div className="absolute -right-32 top-10 h-80 w-80 rounded-full bg-accent/10 blur-3xl" />
      <div className="container relative max-w-3xl">
        <div className="mb-2 text-xs uppercase tracking-[0.28em] text-accent lg:mb-3">Правовая информация</div>
        <h1 className="text-balance text-2xl font-bold tracking-tight sm:text-3xl lg:text-5xl">{document.title}</h1>
        <p className="mt-2 text-xs text-on-dark/60 sm:text-sm lg:mt-4">Редакция от {document.updatedAt}. Применимо к пользователям на территории Республики Беларусь.</p>
      </div>
    </section>

    <section className="py-12 lg:py-16">
      <div className="container max-w-3xl">
        <article className="space-y-10">
          {document.sections.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-28">
              <h2 className="mb-4 text-xl font-bold tracking-tight text-foreground lg:text-2xl">{section.title}</h2>
              <div className="space-y-3 text-base leading-relaxed text-muted-foreground">
                {section.paragraphs.map((paragraph) => (
                  <LegalParagraph key={paragraph} text={paragraph} />
                ))}
                {section.useAdminOperatorSummary ? <LegalOperatorSummary /> : null}
                {section.list ? (
                  <ul className="list-disc space-y-2 pl-5 marker:text-accent">
                    {section.list.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : null}
                {section.afterList?.map((paragraph) => (
                  <LegalParagraph key={paragraph} text={paragraph} />
                ))}
                {section.useAdminContacts ? <LegalContactBlock /> : null}
              </div>
            </section>
          ))}
        </article>

        <nav
          aria-label="Другие правовые документы"
          className="mt-12 flex flex-wrap gap-3 border-t border-border pt-8"
        >
          <LegalNavLink to={LEGAL_PATHS.privacy} current={document.id === "privacy"}>
            Политика конфиденциальности
          </LegalNavLink>
          <LegalNavLink to={LEGAL_PATHS.terms} current={document.id === "terms"}>
            Условия работы
          </LegalNavLink>
          <LegalNavLink to={LEGAL_PATHS.userAgreement} current={document.id === "user-agreement"}>
            Пользовательское соглашение
          </LegalNavLink>
        </nav>

        {children}
      </div>
    </section>
  </>
);

const LegalNavLink = ({ to, current, children }: { to: string; current: boolean; children: ReactNode }) => (
  <AnimatedLink
    to={to}
    className={`rounded-full border px-4 py-2 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] ${
      current
        ? "border-accent bg-accent/10 text-accent"
        : "border-border bg-secondary/40 text-foreground hover:border-accent/40 hover:text-accent"
    }`}
    aria-current={current ? "page" : undefined}
  >
    {children}
  </AnimatedLink>
);
