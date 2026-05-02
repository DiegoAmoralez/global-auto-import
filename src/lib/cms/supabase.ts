import { createClient } from "@supabase/supabase-js";
import { seedContent } from "./seed";
import { hashPassword, normalizeCmsContent } from "./storage";
import { type CmsContent, type CmsRole, type CmsSession, type CmsUser, type CreateCmsUserInput } from "./types";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL ?? "https://vfmcwqvelgrhydlbrabq.supabase.co";
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? "sb_publishable_WM6p2bjqqHpuTVM5QO8kAA_7I1vVKyR";

export const supabase = createClient(supabaseUrl, supabasePublishableKey);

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
  const { error } = await supabase.rpc("cms_save_content", { p_token: session.token, p_content: content });
  if (error) throw error;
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

export const uploadCmsImage = async (file: File) => {
  const path = `cars/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
  const contentType = file.type || "image/jpeg";
  const { error } = await supabase.storage.from("cms-images").upload(path, file, {
    contentType,
    upsert: true,
    cacheControl: "3600",
  });
  if (error) throw error;
  return supabase.storage.from("cms-images").getPublicUrl(path).data.publicUrl;
};
