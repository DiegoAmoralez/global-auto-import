import type { ReactNode } from "react";
import { resolveMailtoHref } from "@/lib/cms/contactLinks";
import { useCms } from "@/lib/cms/useCms";

const PLACEHOLDER_BRAND = "{{ADMIN_BRAND}}";
const PLACEHOLDER_EMAIL = "{{ADMIN_EMAIL}}";
const PLACEHOLDER_ADDRESS = "{{ADMIN_ADDRESS}}";

export const LegalOperatorSummary = () => {
  const { content } = useCms();
  const { siteSettings } = content;
  const brandName = siteSettings.brandName.replace(/\s+/g, " ").trim() || "PKMOTORS";
  const parts = [
    brandName,
    siteSettings.address.trim() ? `адрес: ${siteSettings.address.trim()}` : "",
    siteSettings.email.trim() ? `e-mail: ${siteSettings.email.trim()}` : "",
    siteSettings.phone.trim() ? `телефон: ${siteSettings.phone.trim()}` : "",
  ].filter(Boolean);

  return <p className="font-medium text-foreground">{parts.join(", ")}.</p>;
};

export const LegalParagraph = ({ text }: { text: string }) => {
  const { content } = useCms();
  const { siteSettings } = content;
  const brandName = siteSettings.brandName.replace(/\s+/g, " ").trim() || "PKMOTORS";
  const email = siteSettings.email.trim();
  const address = siteSettings.address.trim();
  const mailtoHref = resolveMailtoHref(email);

  if (!text.includes("{{")) {
    return <p>{text}</p>;
  }

  const segments = splitByPlaceholders(text, [PLACEHOLDER_BRAND, PLACEHOLDER_EMAIL, PLACEHOLDER_ADDRESS]);
  return (
    <p>
      {segments.map((segment, index) => {
        if (segment === PLACEHOLDER_BRAND) return <span key={index}>{brandName}</span>;
        if (segment === PLACEHOLDER_EMAIL) {
          if (!email) return <span key={index}>контактный e-mail в разделе «Контакты» на Сайте</span>;
          return mailtoHref ? (
            <a key={index} href={mailtoHref} className="font-semibold text-accent transition-colors hover:text-accent/80">
              {email}
            </a>
          ) : (
            <span key={index}>{email}</span>
          );
        }
        if (segment === PLACEHOLDER_ADDRESS) {
          return <span key={index}>{address || "адрес, указанный в разделе «Контакты» на Сайте"}</span>;
        }
        return <span key={index}>{segment}</span>;
      })}
    </p>
  );
};

const splitByPlaceholders = (text: string, placeholders: string[]): ReactNode[] => {
  const pattern = new RegExp(`(${placeholders.map((p) => p.replace(/[{}]/g, "\\$&")).join("|")})`, "g");
  return text.split(pattern).filter((part) => part.length > 0);
};
