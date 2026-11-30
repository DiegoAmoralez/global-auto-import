/**
 * @deprecated HB.BY / Plesk uses PHP+MySQL (`src/lib/cms/api.ts` + `server/api`).
 * Kept for reference / emergency revive of a Supabase project only.
 */
import { createClient } from "@supabase/supabase-js";
import { seedContent } from "./seed";
import { hashPassword, normalizeCmsContent } from "./storage";
import { type CmsContent, type CmsRole, type CmsSession, type CmsUser, type CreateCmsUserInput } from "./types";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL ?? "";

const readEnvKey = (value: unknown) => (typeof value === "string" ? value.trim() : "");

/** JWT anon key (eyJ...) — нужен для Storage из браузера. Publishable key (sb_publishable_...) не подходит. */
export const supabaseAnonJwtKey = readEnvKey(import.meta.env.VITE_SUPABASE_ANON_KEY);

export const isSupabaseStorageKeyConfigured = () => Boolean(supabaseUrl) && supabaseAnonJwtKey.startsWith("eyJ");

export const SUPABASE_STORAGE_KEY_HINT =
  "Supabase deprecated for HB.BY. Use PHP API (`VITE_CMS_BACKEND=php`). For legacy: set VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY.";

export const assertSupabaseStorageKeyConfigured = () => {
  if (isSupabaseStorageKeyConfigured()) return;
  throw new Error(SUPABASE_STORAGE_KEY_HINT);
};

const supabaseAnonKey = supabaseAnonJwtKey || readEnvKey(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY) || "missing";

export const supabase = createClient(supabaseUrl || "http://127.0.0.1", supabaseAnonKey);

type DbUser = { id: string; name: string; username: string; role: CmsRole; created_at: string; updated_at: string };
type LoginResult = DbUser & { token: string };

const mapUser = (user: DbUser): CmsUser => ({
  id: user.id,
  name: user.name,
  username: user.username,
  role: user.role,
  passwordHash: "",
  createdAt: user.created_at,
  updatedAt: user.updated_at,
});

export const fetchSupabaseContent = async () => {
  const { data, error } = await supabase.rpc("cms_seed_content", { p_content: seedContent });
  if (error) throw error;
  return data ? normalizeCmsContent(data as Partial<CmsContent>) : null;
};

export const saveSupabaseContent = async (session: CmsSession | null, content: CmsContent) => {
  if (!session) throw new Error("Для сохранения нужно войти в CMS.");

  try {
    const { error } = await supabase.rpc("cms_save_content", { p_token: session.token, p_content: content });
    if (error) throw error;
    return;
  } catch (error) {
    const message = error instanceof Error ? error.message.toLowerCase() : "";
    const shouldUseApi =
      message.includes("failed to fetch") ||
      message.includes("network") ||
      message.includes("fetch") ||
      error instanceof TypeError;

    if (!shouldUseApi) {
      throw error instanceof Error ? error : new Error("Не удалось сохранить контент.");
    }
  }

  const response = await fetch("/api/save-cms-content", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Cms-Token": session.token,
    },
    body: JSON.stringify({ content }),
  });

  const payload = (await response.json().catch(() => ({}))) as { error?: string };
  if (!response.ok) {
    throw new Error(payload.error ?? `Save failed (${response.status})`);
  }
};

export const loginSupabaseUser = async (username: string, password: string) => {
  const { data, error } = await supabase.rpc("cms_login", { p_username: username, p_password_hash: hashPassword(password) });
  if (error) throw error;
  const [result] = (data ?? []) as LoginResult[];
  if (!result) return null;
  return { session: { userId: result.id, token: result.token, createdAt: new Date().toISOString() }, user: mapUser(result) };
};

export const logoutSupabaseUser = async (session: CmsSession | null) => {
  if (session) await supabase.rpc("cms_logout", { p_token: session.token });
};

export const fetchSupabaseSessionUser = async (session: CmsSession | null) => {
  if (!session) return null;
  const { data, error } = await supabase.rpc("cms_session_user", { p_token: session.token });
  if (error) throw error;
  const [result] = (data ?? []) as DbUser[];
  return result ? mapUser(result) : null;
};

export const fetchSupabaseUsers = async (session: CmsSession | null) => {
  if (!session) return [];
  const { data, error } = await supabase.rpc("cms_list_users", { p_token: session.token });
  if (error) throw error;
  return ((data ?? []) as DbUser[]).map(mapUser);
};

export const createSupabaseUser = async (session: CmsSession | null, input: CreateCmsUserInput) => {
  if (!session) throw new Error("Для создания учеток нужно войти в CMS.");
  const { data, error } = await supabase.rpc("cms_create_user", { p_token: session.token, p_name: input.name, p_username: input.username, p_password_hash: hashPassword(input.password), p_role: input.role });
  if (error) throw error;
  return ((data ?? []) as DbUser[]).map(mapUser);
};

export const deleteSupabaseUser = async (session: CmsSession | null, userId: string) => {
  if (!session) throw new Error("Для удаления учеток нужно войти в CMS.");
  const { error } = await supabase.rpc("cms_delete_user", { p_token: session.token, p_user_id: userId });
  if (error) throw error;
};
