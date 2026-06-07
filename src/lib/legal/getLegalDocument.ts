import { resolveTelegramHref } from "@/lib/cms/contactLinks";
import { buildPrivacyPolicy } from "./content/privacyPolicy";
import { buildTermsOfWork } from "./content/termsOfWork";
import { buildUserAgreement } from "./content/userAgreement";
import { LEGAL_DOCUMENT_BY_PATH, type LegalDocumentId } from "./routes";
import type { LegalCompanyInfo, LegalDocument } from "./types";

export const getLegalCompanyInfo = (siteSettings: {
  brandName: string;
  email: string;
  phone: string;
  phoneHref: string;
  address: string;
  telegram: string;
  telegramHref: string;
  whatsappLabel: string;
  whatsappHref: string;
}): LegalCompanyInfo => ({
  brandName: siteSettings.brandName.replace(/\s+/g, " ").trim() || "PKMOTORS",
  email: siteSettings.email.trim(),
  phone: siteSettings.phone.trim(),
  phoneHref: siteSettings.phoneHref.trim(),
  address: siteSettings.address.trim(),
  telegram: siteSettings.telegram.trim(),
  telegramHref: resolveTelegramHref(siteSettings.telegramHref, siteSettings.telegram),
  whatsappLabel: siteSettings.whatsappLabel.trim(),
  whatsappHref: siteSettings.whatsappHref.trim(),
});

export const getLegalDocumentById = (id: LegalDocumentId): LegalDocument => {
  switch (id) {
    case "privacy":
      return buildPrivacyPolicy();
    case "terms":
      return buildTermsOfWork();
    case "userAgreement":
      return buildUserAgreement();
  }
};

export const getLegalDocumentByPath = (path: string): LegalDocument | null => {
  const id = LEGAL_DOCUMENT_BY_PATH[path];
  if (!id) return null;
  return getLegalDocumentById(id);
};
