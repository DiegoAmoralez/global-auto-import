import { seedContent } from "./seed";
import { normalizeCmsContent } from "./storage";
import { type CmsContent, type CmsSession, type CmsUser, type CreateCmsUserInput } from "./types";

const apiBase = () => {
  const raw = import.meta.env.VITE_API_BASE?.trim();
  if (raw) return raw.replace(/\/$/, "");
  return "/api";
};

const endpoint = (name: string) => `${apiBase()}/${name}`;

type ApiErrorPayload = { ok?: boolean; error?: string };

const parseJson = async <T>(response: Response): Promise<T> => {
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    throw new Error(`API ${response.status}: ожидался JSON.`);
  }
  return (await response.json()) as T;
};

const throwIfError = async (response: Response) => {
  const payload = await parseJson<ApiErrorPayload & Record<string, unknown>>(response);
  if (!response.ok || payload.ok === false) {
    throw new Error(String(payload.error ?? `Ошибка API (${response.status})`));
  }
  return payload;
};

const authHeaders = (session: CmsSession | null): HeadersInit => {
  if (!session?.token) return { "Content-Type": "application/json" };
  return {
    "Content-Type": "application/json",
    "X-Cms-Token": session.token,
  };
};

export const isPhpApiConfigured = () => {
  const mode = import.meta.env.VITE_CMS_BACKEND?.trim().toLowerCase();
  if (mode === "local") return false;
  if (mode === "php" || mode === "plesk") return true;
  // Default on production builds: PHP API. Dev can still probe.
  return true;
};

export const fetchRemoteContent = async (): Promise<CmsContent | null> => {
  const response = await fetch(endpoint("content.php"), { method: "GET" });
  const payload = await throwIfError(response);
  let content = (payload.content as Partial<CmsContent> | null) ?? null;
  const rowExists = payload.exists === true;

  // Only attempt first-install seed when the DB has no cms_content row.
  // Server seed is INSERT IGNORE (never UPDATE) so concurrent boots cannot wipe prod.
  if (!content && !rowExists) {
    const seedResponse = await fetch(endpoint("content.php"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: seedContent }),
    });
    const seeded = await throwIfError(seedResponse);
    content = (seeded.content as Partial<CmsContent> | null) ?? (seeded.exists === true ? null : seedContent);
  }

  return content ? normalizeCmsContent(content) : null;
};

export const saveRemoteContent = async (session: CmsSession | null, content: CmsContent) => {
  if (!session) throw new Error("Для сохранения нужно войти в CMS.");
  const response = await fetch(endpoint("save-content.php"), {
    method: "POST",
    headers: authHeaders(session),
    body: JSON.stringify({ content }),
  });
  await throwIfError(response);
};

export const loginRemoteUser = async (username: string, password: string) => {
  const response = await fetch(endpoint("login.php"), {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    cache: "no-store",
    body: JSON.stringify({
      username: username.trim(),
      password: password.trim(),
    }),
  });
  const payload = await throwIfError(response);
  const session = payload.session as CmsSession | undefined;
  const user = payload.user as CmsUser | undefined;
  if (!session || !user) return null;
  if (session.token.startsWith("local:")) {
    throw new Error("Сервер вернул local-сессию — проверьте api/login.php.");
  }
  return { session, user };
};

export const logoutRemoteUser = async (session: CmsSession | null) => {
  if (!session) return;
  await fetch(endpoint("logout.php"), {
    method: "POST",
    headers: authHeaders(session),
    body: JSON.stringify({}),
  }).catch(() => undefined);
};

export const fetchRemoteSessionUser = async (session: CmsSession | null) => {
  if (!session) return null;
  const response = await fetch(endpoint("session.php"), {
    method: "GET",
    headers: { "X-Cms-Token": session.token },
  });
  const payload = await throwIfError(response);
  return (payload.user as CmsUser | null) ?? null;
};

export const fetchRemoteUsers = async (session: CmsSession | null) => {
  if (!session) return [];
  const response = await fetch(endpoint("users.php"), {
    method: "GET",
    headers: { "X-Cms-Token": session.token },
  });
  const payload = await throwIfError(response);
  return (payload.users as CmsUser[]) ?? [];
};

export const createRemoteUser = async (session: CmsSession | null, input: CreateCmsUserInput) => {
  if (!session) throw new Error("Для создания учеток нужно войти в CMS.");
  const response = await fetch(endpoint("users.php"), {
    method: "POST",
    headers: authHeaders(session),
    body: JSON.stringify(input),
  });
  await throwIfError(response);
};

export const deleteRemoteUser = async (session: CmsSession | null, userId: string) => {
  if (!session) throw new Error("Для удаления учеток нужно войти в CMS.");
  const response = await fetch(endpoint("users.php"), {
    method: "DELETE",
    headers: authHeaders(session),
    body: JSON.stringify({ userId }),
  });
  await throwIfError(response);
};

export const uploadRemoteImage = async (file: File, token: string) => {
  const contentType = file.type && file.type !== "application/octet-stream" ? file.type : "image/jpeg";
  const response = await fetch(endpoint("upload-image.php"), {
    method: "POST",
    headers: {
      "Content-Type": contentType,
      "X-File-Name": encodeURIComponent(file.name),
      "X-Cms-Token": token,
    },
    body: file,
  });
  const payload = await throwIfError(response);
  const url = (payload.url as string | undefined) ?? (payload.path as string | undefined);
  if (!url) throw new Error("API не вернул URL файла.");
  return url;
};
