export type LegalCompanyInfo = {
  brandName: string;
  email: string;
  phone: string;
  phoneHref: string;
  address: string;
  telegram: string;
  telegramHref: string;
  whatsappLabel: string;
  whatsappHref: string;
};

export type LegalSection = {
  id: string;
  title: string;
  paragraphs: string[];
  list?: string[];
  afterList?: string[];
  /** Компактная строка оператора из CMS */
  useAdminOperatorSummary?: boolean;
  /** Контакты подставляются из CMS (админка → Контент сайта → Контакты) */
  useAdminContacts?: boolean;
};

export type LegalDocument = {
  id: string;
  title: string;
  metaDescription: string;
  updatedAt: string;
  sections: LegalSection[];
};
