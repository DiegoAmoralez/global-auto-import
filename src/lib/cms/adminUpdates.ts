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
  version: "2026.12.01-pkm6-login",
  dateLabel: "1 декабря 2026",
  title: "Обновление CMS",
  changes: [
    "Серверный вход: на хостинге больше нет тихого fallback в local: — если /api/login.php не принял логин, увидите реальную ошибку.",
    "Логин/пароль обрезаются от пробелов (раньше пробел в пароле давал 401 на сервере и local: в браузере).",
    "Фото объявлений: JPEG/PNG/WebP/GIF на сервер через /api/upload-image.php; HEIC не принимается.",
    "После входа сессия должна быть без префикса local: — тогда фото и объявления пишутся в БД/uploads.",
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
