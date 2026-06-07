export const LEGAL_PATHS = {
  privacy: "/privacy",
  terms: "/terms",
  userAgreement: "/user-agreement",
} as const;

export type LegalDocumentId = keyof typeof LEGAL_PATHS;

export const LEGAL_LINK_HREF_BY_ID: Record<string, string> = {
  "legal-privacy": LEGAL_PATHS.privacy,
  "legal-terms": LEGAL_PATHS.terms,
  "legal-user": LEGAL_PATHS.userAgreement,
};

export const LEGAL_DOCUMENT_BY_PATH: Record<string, LegalDocumentId> = {
  [LEGAL_PATHS.privacy]: "privacy",
  [LEGAL_PATHS.terms]: "terms",
  [LEGAL_PATHS.userAgreement]: "userAgreement",
};

export const normalizeLegalLinkHref = (id: string, href: string): string => {
  const trimmed = href.trim();
  if (trimmed && trimmed !== "#") return trimmed;
  return LEGAL_LINK_HREF_BY_ID[id] ?? trimmed;
};
