/** Отступ сверху под фиксированную шапку (примерно бар + pt). */
export const SCROLL_HEADER_OFFSET = 96;

/** Скролл к элементу с id/hash так, чтобы блок оказался по вертикали в центре окна. */
export const scrollToAnchorCentered = (hash: string, behavior: ScrollBehavior = "smooth") => {
  const id = hash.startsWith("#") ? hash.slice(1) : hash;
  if (!id) return false;
  const el = document.getElementById(id);
  if (!el) return false;
  el.scrollIntoView({ behavior, block: "center", inline: "nearest" });
  return true;
};

/** Плавный скролл к якорю с учётом шапки (форма заявки, начало секции). */
export const scrollToIdWithHeaderOffset = (id: string, behavior: ScrollBehavior = "smooth") => {
  const clean = id.startsWith("#") ? id.slice(1) : id;
  if (!clean) return false;
  const el = document.getElementById(clean);
  if (!el) return false;
  const top = el.getBoundingClientRect().top + window.scrollY - SCROLL_HEADER_OFFSET;
  window.scrollTo({ top: Math.max(0, top), behavior });
  return true;
};
