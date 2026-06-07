import { createClient } from "@supabase/supabase-js";
import type { IncomingMessage } from "node:http";

type VercelRequest = IncomingMessage & {
  method?: string;
  body?: unknown;
  headers: IncomingMessage["headers"] & Record<string, string | string[] | undefined>;
};

type VercelResponse = {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => VercelResponse;
  json: (body: unknown) => void;
};

const headerValue = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)?.trim() ?? "";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-Cms-Token");

  if (req.method === "OPTIONS") {
    return res.status(204).json(null);
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const supabaseUrl = process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) {
    return res.status(503).json({ error: "Save service not configured" });
  }

  const token = headerValue(req.headers["x-cms-token"]);
  if (!token) {
    return res.status(401).json({ error: "CMS session required" });
  }

  const body = req.body as { content?: unknown } | undefined;
  if (!body?.content || typeof body.content !== "object") {
    return res.status(400).json({ error: "Missing content payload" });
  }

  const supabase = createClient(supabaseUrl, serviceKey);
  const { data: sessionUsers, error: sessionError } = await supabase.rpc("cms_session_user", { p_token: token });
  if (sessionError || !sessionUsers?.length) {
    return res.status(401).json({ error: "Invalid CMS session" });
  }

  const role = (sessionUsers[0] as { role?: string }).role;
  if (role !== "admin" && role !== "editor") {
    return res.status(403).json({ error: "Insufficient permissions" });
  }

  const { error: saveError } = await supabase.from("cms_content").upsert({
    id: "main",
    content: body.content,
    updated_at: new Date().toISOString(),
  });

  if (saveError) {
    return res.status(500).json({ error: saveError.message });
  }

  return res.status(200).json({ ok: true });
}
