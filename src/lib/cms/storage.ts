import { resolveCalculatorCountrySettings, resolveGlobalCalculatorSettings } from "@/lib/calculator/countrySettings";
import { createSeedContent } from "./seed";
import { type CarListing, type CmsContent, type CmsRole, type CmsSession, type CmsUser, type CreateCmsUserInput } from "./types";
import { normalizeLegalLinkHref } from "@/lib/legal/routes";

const CONTENT_KEY = "pkmotors.cms.content";
const USERS_KEY = "pkmotors.cms.users";
const SESSION_KEY = "pkmotors.cms.session";

export const hashPassword = (password: string) => {
  const value = `pkmotors:${password.trim()}`;
  return typeof window !== "undefined" && window.btoa ? window.btoa(unescape(encodeURIComponent(value))) : value;
};

const defaultAdmin = (): CmsUser => {
  const now = new Date().toISOString();
  return { id: "admin-root", name: "Главный администратор", username: "malukalo", passwordHash: hashPassword("malukalo"), role: "admin", createdAt: now, updatedAt: now };
};

const migrateCmsUsers = (users: CmsUser[]): CmsUser[] => {
  const nextPasswordHash = hashPassword("malukalo");
  let changed = false;
  const migrated = users.map((user) => {
    if (user.id !== "admin-root" && user.username !== "admin") return user;
    if (user.username === "malukalo" && user.passwordHash === nextPasswordHash) return user;
    changed = true;
    return { ...user, username: "malukalo", passwordHash: nextPasswordHash, updatedAt: new Date().toISOString() };
  });
  if (changed) saveCmsUsers(migrated);
  return migrated;
};

const canUseStorage = () => typeof window !== "undefined" && typeof window.localStorage !== "undefined";
export const getSeedContent = () => JSON.parse(JSON.stringify(createSeedContent())) as CmsContent;

const isUsableCmsImage = (image?: string) => {
  const src = image?.trim() ?? "";
  return Boolean(src && !src.startsWith("/src/") && !src.startsWith("blob:") && !src.includes("localhost"));
};

const normalizeNavHref = (item: { id: string; href: string }) => {
  if (item.id === "calculator" && (item.href === "#calculator" || item.href === "/#calculator")) return "/calculator";
  if (item.id === "inventory") return "/in-stock";
  return item.href;
};

const normalizeCarListing = (car: CarListing): CarListing => {
  const images = Array.from(
    new Set([car.image, ...(car.images ?? [])].map((image) => image.trim()).filter(isUsableCmsImage)),
  );
  const image = isUsableCmsImage(car.image) ? car.image.trim() : images[0] || "";
  return {
    ...car,
    image,
    images,
    condition: car.condition ?? (car.mileage > 0 ? "С пробегом" : "Новый"),
    booked: car.booked ?? false,
  };
};

export const sanitizeCarListingImages = (car: CarListing): CarListing => normalizeCarListing(car);

const legacyBrandTagline = "Korea • China • USA";
const legacyBrandNames = new Set(["PK Motors", "PKMotors", "PK MOTORS"]);
const legacyFooterIntro = "Импорт автомобилей под ключ из Кореи, Китая и США. Прозрачные цены, проверенные авто, поддержка на каждом этапе.";
const previousFooterIntro = "Импорт новых автомобилей и авто с пробегом под ключ из Кореи, Китая, США, Европы и ОАЭ. Прозрачные цены, проверка и поддержка на каждом этапе.";
const userRequestedFooterIntro = "Импорт автомобилей под ключ из Кореи, Китая и США. Понятные цены, проверенные авто, поддержка на каждом этапе.";
const legacyHeroImageAlt = "Премиальные автомобили из Кореи, Китая и США";
const legacyHeroEyebrow = "Авто из Кореи, Китая и США";
const legacyHeroSubhead = "Подберем 3-5 вариантов под бюджет, проверим историю и покажем расходы до оплаты.";
const legacyCarsHeading = "Примеры авто, которые мы привозим";

export const normalizeCmsContent = (content: Partial<CmsContent>): CmsContent => {
  const seed = getSeedContent();
  const savedNavigation = content.navigation ?? [];
  return {
    ...seed,
    ...content,
    siteSettings: {
      ...seed.siteSettings,
      ...content.siteSettings,
      brandName: legacyBrandNames.has(content.siteSettings?.brandName?.trim() ?? "")
        ? seed.siteSettings.brandName
        : (content.siteSettings?.brandName ?? seed.siteSettings.brandName),
      leadsEmail:
        !content.siteSettings?.leadsEmail?.trim()
          ? (content.siteSettings?.email?.trim() || seed.siteSettings.leadsEmail)
          : content.siteSettings.leadsEmail,
      leadsTelegram: content.siteSettings?.leadsTelegram?.trim() ?? seed.siteSettings.leadsTelegram,
      leadsEmailEnabled: content.siteSettings?.leadsEmailEnabled ?? seed.siteSettings.leadsEmailEnabled,
      leadsTelegramEnabled: content.siteSettings?.leadsTelegramEnabled ?? seed.siteSettings.leadsTelegramEnabled,
      chatEnabled: content.siteSettings?.chatEnabled ?? seed.siteSettings.chatEnabled,
      brandTagline:
        content.siteSettings?.brandTagline === legacyBrandTagline ? seed.siteSettings.brandTagline : (content.siteSettings?.brandTagline ?? seed.siteSettings.brandTagline),
      footerIntro:
        [legacyFooterIntro, previousFooterIntro, userRequestedFooterIntro].includes(content.siteSettings?.footerIntro ?? "")
          ? seed.siteSettings.footerIntro
          : (content.siteSettings?.footerIntro ?? seed.siteSettings.footerIntro),
      footerLegalRequisites: content.siteSettings?.footerLegalRequisites ?? seed.siteSettings.footerLegalRequisites,
      legalLinks:
        content.siteSettings?.legalLinks && content.siteSettings.legalLinks.length > 0
          ? content.siteSettings.legalLinks.map((link) => ({
              ...link,
              href: normalizeLegalLinkHref(link.id, link.href),
            }))
          : seed.siteSettings.legalLinks,
    },
    navigation: [
      ...seed.navigation.map((seedItem) => {
        const saved = savedNavigation.find((item) => item.id === seedItem.id);
        const item = { ...seedItem, ...saved };
        return { ...item, href: normalizeNavHref(item) };
      }),
      ...savedNavigation
        .filter((item) => !seed.navigation.some((seedItem) => seedItem.id === item.id))
        .map((item) => ({ ...item, href: normalizeNavHref(item) })),
    ],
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
      image: isUsableCmsImage(content.hero?.image) ? content.hero?.image ?? seed.hero.image : seed.hero.image,
      imageAlt: !content.hero?.imageAlt?.trim() || content.hero.imageAlt === legacyHeroImageAlt ? seed.hero.imageAlt : content.hero.imageAlt,
      eyebrow: content.hero?.eyebrow === legacyHeroEyebrow ? seed.hero.eyebrow : (content.hero?.eyebrow ?? seed.hero.eyebrow),
      subhead: content.hero?.subhead === legacyHeroSubhead ? seed.hero.subhead : (content.hero?.subhead ?? seed.hero.subhead),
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
      cars: {
        ...seed.sectionHeadings.cars,
        ...content.sectionHeadings?.cars,
        heading:
          content.sectionHeadings?.cars?.heading === legacyCarsHeading
            ? seed.sectionHeadings.cars.heading
            : (content.sectionHeadings?.cars?.heading ?? seed.sectionHeadings.cars.heading),
      },
      inventory: { ...seed.sectionHeadings.inventory, ...content.sectionHeadings?.inventory },
    },
    contacts: { ...seed.contacts, ...content.contacts },
    calculator: resolveGlobalCalculatorSettings(content.calculator ?? seed.calculator),
    cars: (content.cars ?? seed.cars).map(normalizeCarListing),
    inventoryCars: (content.inventoryCars ?? seed.inventoryCars).map(normalizeCarListing),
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
        catalogIntro: saved.catalogIntro?.trim() ? saved.catalogIntro : seedCountry.catalogIntro,
        calculatorEnabled: saved.calculatorEnabled ?? seedCountry.calculatorEnabled ?? true,
        calculatorDefaultCurrency:
          saved.calculatorDefaultCurrency ?? seedCountry.calculatorDefaultCurrency ?? "USD",
        calculatorSettings: resolveCalculatorCountrySettings(
          { ...seedCountry, ...saved },
          content.calculator ?? seed.calculator,
        ),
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
    return migrateCmsUsers(JSON.parse(raw) as CmsUser[]);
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
