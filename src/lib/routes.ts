/** Приводит ссылки из CMS к путям приложения (в т.ч. устаревший #calculator). */
export const appHref = (href: string): string => {
  const trimmed = href.trim();
  if (trimmed === "#calculator" || trimmed === "/#calculator") return "/calculator";
  if (trimmed.startsWith("#")) return `/${trimmed}`;
  return trimmed;
};

/** Ссылки, которые ведут на маршруты React Router (включая «/»), без hash-якоря. */
export const isRouterLinkTarget = (href: string): boolean => {
  if (!href.startsWith("/") || href.startsWith("//")) return false;
  return !href.includes("#");
};
