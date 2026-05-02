import { createSeedContent } from "./seed";
import { type CmsContent, type CmsRole, type CmsSession, type CmsUser, type CreateCmsUserInput } from "./types";

const CONTENT_KEY = "pkmotors.cms.content";
const USERS_KEY = "pkmotors.cms.users";
const SESSION_KEY = "pkmotors.cms.session";

export const hashPassword = (password: string) => {
  const value = `pkmotors:${password.trim()}`;
  return typeof window !== "undefined" && window.btoa ? window.btoa(unescape(encodeURIComponent(value))) : value;
};

const defaultAdmin = (): CmsUser => {
  const now = new Date().toISOString();
  return { id: "admin-root", name: "Главный администратор", username: "admin", passwordHash: hashPassword("admin123"), role: "admin", createdAt: now, updatedAt: now };
};

const canUseStorage = () => typeof window !== "undefined" && typeof window.localStorage !== "undefined";
export const getSeedContent = () => JSON.parse(JSON.stringify(createSeedContent())) as CmsContent;

export const normalizeCmsContent = (content: Partial<CmsContent>): CmsContent => {
  const seed = getSeedContent();
  return {
    ...seed,
    ...content,
    siteSettings: {
      ...seed.siteSettings,
      ...content.siteSettings,
      legalLinks:
        content.siteSettings?.legalLinks && content.siteSettings.legalLinks.length > 0
          ? content.siteSettings.legalLinks
          : seed.siteSettings.legalLinks,
    },
    navigation: (content.navigation ?? seed.navigation).map((item) =>
      item.id === "calculator" && (item.href === "#calculator" || item.href === "/#calculator") ? { ...item, href: "/calculator" } : item,
    ),
    mobileStickyCta: {
      ...seed.mobileStickyCta,
      ...content.mobileStickyCta,
      href:
        content.mobileStickyCta?.href === "#calculator" || content.mobileStickyCta?.href === "/#calculator"
          ? "/calculator"
          : (content.mobileStickyCta?.href ?? seed.mobileStickyCta.href),
    },
    hero: {
      ...seed.hero,
      ...content.hero,
      image: content.hero?.image?.trim() ? content.hero.image : seed.hero.image,
      imageAlt: content.hero?.imageAlt?.trim() ? content.hero.imageAlt : seed.hero.imageAlt,
      primaryCta: {
        ...seed.hero.primaryCta,
        ...content.hero?.primaryCta,
        href:
          content.hero?.primaryCta?.href === "#calculator" || content.hero?.primaryCta?.href === "/#calculator"
            ? "/calculator"
            : (content.hero?.primaryCta?.href ?? seed.hero.primaryCta.href),
      },
      secondaryCta: { ...seed.hero.secondaryCta, ...content.hero?.secondaryCta },
    },
    sectionHeadings: {
      ...seed.sectionHeadings,
      ...content.sectionHeadings,
      cars: { ...seed.sectionHeadings.cars, ...content.sectionHeadings?.cars },
    },
    contacts: { ...seed.contacts, ...content.contacts },
    calculator: {
      ...seed.calculator,
      ...content.calculator,
      destinations:
        content.calculator?.destinations && content.calculator.destinations.length > 0
          ? content.calculator.destinations
          : seed.calculator.destinations,
    },
    cars: content.cars ?? seed.cars,
    countries: seed.countries.map((seedCountry) => {
      const saved = content.countries?.find((c) => c.id === seedCountry.id);
      if (!saved) return seedCountry;
      return {
        ...seedCountry,
        ...saved,
        benefitsIntro: saved.benefitsIntro?.trim() ? saved.benefitsIntro : seedCountry.benefitsIntro,
        benefits: saved.benefits && saved.benefits.length > 0 ? saved.benefits : seedCountry.benefits,
        brands: saved.brands?.length ? saved.brands : seedCountry.brands,
        description: saved.description?.trim() ? saved.description : seedCountry.description,
        primaryCta: { ...seedCountry.primaryCta, ...saved.primaryCta },
        secondaryCta: {
          ...seedCountry.secondaryCta,
          ...saved.secondaryCta,
          href: (() => {
            const h = saved.secondaryCta?.href ?? seedCountry.secondaryCta.href;
            return h === "#calculator" || h === "/#calculator" ? "/calculator" : h;
          })(),
        },
      };
    }),
  };
};

export const loadCmsContent = () => {
  if (!canUseStorage()) return getSeedContent();
  try {
    const raw = window.localStorage.getItem(CONTENT_KEY);
    return raw ? normalizeCmsContent(JSON.parse(raw) as Partial<CmsContent>) : getSeedContent();
  } catch {
    return getSeedContent();
  }
};

export const saveCmsContent = (content: CmsContent) => {
  if (canUseStorage()) window.localStorage.setItem(CONTENT_KEY, JSON.stringify(content));
};

export const resetCmsContent = () => {
  const next = getSeedContent();
  saveCmsContent(next);
  return next;
};

export const parseImportedContent = (json: string) => normalizeCmsContent(JSON.parse(json) as Partial<CmsContent>);

export const loadCmsUsers = (): CmsUser[] => {
  if (!canUseStorage()) return [defaultAdmin()];
  try {
    const raw = window.localStorage.getItem(USERS_KEY);
    if (!raw) {
      const users = [defaultAdmin()];
      saveCmsUsers(users);
      return users;
    }
    return JSON.parse(raw) as CmsUser[];
  } catch {
    return [defaultAdmin()];
  }
};

export const saveCmsUsers = (users: CmsUser[]) => {
  if (canUseStorage()) window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

export const loadCmsSession = (): CmsSession | null => {
  if (!canUseStorage()) return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as CmsSession) : null;
  } catch {
    return null;
  }
};

export const saveCmsSession = (session: CmsSession | null) => {
  if (!canUseStorage()) return;
  if (!session) window.localStorage.removeItem(SESSION_KEY);
  else window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
};

const LOCAL_SESSION_PREFIX = "local:";

export const isLocalCmsSession = (session: CmsSession | null): boolean => Boolean(session?.token.startsWith(LOCAL_SESSION_PREFIX));

export const createLocalCmsSession = (user: CmsUser): CmsSession => ({
  userId: user.id,
  token: `${LOCAL_SESSION_PREFIX}${typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `t-${Date.now()}`}`,
  createdAt: new Date().toISOString(),
});

export const authenticateCmsUser = (users: CmsUser[], username: string, password: string) =>
  users.find((user) => user.username.toLowerCase() === username.trim().toLowerCase() && user.passwordHash === hashPassword(password));

export const createCmsUser = (users: CmsUser[], input: CreateCmsUserInput) => {
  if (!input.username.trim() || input.password.trim().length < 6) throw new Error("Заполните логин и пароль минимум из 6 символов.");
  if (users.some((user) => user.username.toLowerCase() === input.username.trim().toLowerCase())) throw new Error("Пользователь с таким логином уже существует.");
  const now = new Date().toISOString();
  return [...users, { id: `user-${Date.now()}`, name: input.name.trim() || input.username.trim(), username: input.username.trim().toLowerCase(), passwordHash: hashPassword(input.password), role: input.role as CmsRole, createdAt: now, updatedAt: now }];
};
