import { createClient } from "@supabase/supabase-js";
import type { IncomingMessage } from "node:http";

type VercelRequest = IncomingMessage & {
  method?: string;
  headers: IncomingMessage["headers"] & Record<string, string | string[] | undefined>;
};

type VercelResponse = {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => VercelResponse;
  json: (body: unknown) => void;
};

export const config = {
  api: {
    bodyParser: false,
  },
};

const MIME_BY_EXT: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  heic: "image/heic",
  heif: "image/heif",
  avif: "image/avif",
  bmp: "image/bmp",
};

const readRawBody = (req: IncomingMessage): Promise<Buffer> =>
  new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (chunk: Buffer | string) => {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });

const headerValue = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)?.trim() ?? "";

const resolveContentType = (header: string, fileName: string) => {
  if (header.startsWith("image/")) return header;
  const ext = fileName.split(".").pop()?.toLowerCase() ?? "";
  return MIME_BY_EXT[ext] ?? "image/jpeg";
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-File-Name, X-Cms-Token");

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
    return res.status(503).json({ error: "Upload service not configured" });
  }

  const token = headerValue(req.headers["x-cms-token"]);
  if (!token || token.startsWith("local:")) {
    return res.status(401).json({ error: "CMS session required" });
  }

  const supabase = createClient(supabaseUrl, serviceKey);
  const { data: sessionUsers, error: sessionError } = await supabase.rpc("cms_session_user", { p_token: token });
  const sessionUser = Array.isArray(sessionUsers) ? sessionUsers[0] : sessionUsers;

  if (sessionError || !sessionUser) {
    return res.status(401).json({ error: sessionError?.message ?? "Invalid CMS session" });
  }

  const encodedName = headerValue(req.headers["x-file-name"]);
  const fileName = encodedName ? decodeURIComponent(encodedName) : "photo.jpg";
  const contentType = resolveContentType(headerValue(req.headers["content-type"]) || "image/jpeg", fileName);

  let body: Buffer;
  try {
    body = await readRawBody(req);
  } catch {
    return res.status(400).json({ error: "Failed to read upload body" });
  }

  if (body.length === 0) {
    return res.status(400).json({ error: "Empty file" });
  }

  if (body.length > 10 * 1024 * 1024) {
    return res.status(413).json({ error: "File too large (max 10 MB)" });
  }

  const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, "-") || "photo.jpg";
  const uniqueId = crypto.randomUUID();
  const path = `cars/${Date.now()}-${uniqueId}-${safeName}`;

  const upload = (type: string) =>
    supabase.storage.from("cms-images").upload(path, body, {
      contentType: type,
      upsert: false,
      cacheControl: "3600",
    });

  let uploadError = (await upload(contentType)).error;
  if (uploadError && contentType !== "image/jpeg") {
    uploadError = (await upload("image/jpeg")).error;
  }

  if (uploadError) {
    return res.status(500).json({ error: uploadError.message });
  }

  const { data } = supabase.storage.from("cms-images").getPublicUrl(path);
  return res.status(200).json({ url: data.publicUrl });
}
