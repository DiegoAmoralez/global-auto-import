/**
 * Bump `version` on every admin/SPA deploy that should notify editors.
 * After dismiss, localStorage stores this version and the popup stays hidden
 * until the next different version string.
 */
export type AdminReleaseNotes = {
  /** Unique per deploy — change this to show the popup again */
  version: string;
  /** Human-readable date (Europe/Minsk calendar day of ship) */
  dateLabel: string;
  title: string;
  /** Short Russian bullets shown in /admin */
  changes: string[];
};

const SEEN_VERSION_KEY = "pkmotors.cms.adminSeenVersion";

/** Current shipped admin release — update changelog here on each deploy. */
export const ADMIN_RELEASE: AdminReleaseNotes = {
  version: "2026.12.01-pkm6-published",
  dateLabel: "1 декабря 2026",
  title: "Обновление CMS",
  changes: [
    "Новые объявления по умолчанию с галочкой «Показывать на сайте» — иначе каталог их скрывает (published=false).",
    "Галочка публикации есть и для «Примеры авто», и для «Авто в наличии»; при сохранении черновика — явное предупреждение.",
    "Серверный вход без тихого local:; фото — JPEG/PNG/WebP/GIF в /uploads/cms.",
  ],
};

export const getSeenAdminVersion = (): string | null => {
  try {
    const value = window.localStorage.getItem(SEEN_VERSION_KEY);
    return value && value.trim() ? value.trim() : null;
  } catch {
    return null;
  }
};

export const markAdminVersionSeen = (version: string = ADMIN_RELEASE.version): void => {
  try {
    window.localStorage.setItem(SEEN_VERSION_KEY, version);
  } catch {
    /* private mode / quota — popup may reappear; acceptable */
  }
};

/** True only when this browser has not dismissed the current version yet. */
export const shouldShowAdminReleaseNotes = (): boolean => {
  const seen = getSeenAdminVersion();
  return seen !== ADMIN_RELEASE.version;
};
