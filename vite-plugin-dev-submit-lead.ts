import { loadEnv, type Plugin } from "vite";
import { processLeadSubmission, type SubmitLeadEnv } from "./api/submitLeadCore";

const readBody = (req: import("node:http").IncomingMessage): Promise<string> =>
  new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (chunk) => chunks.push(Buffer.from(chunk)));
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });

const buildDevEnv = (mode: string): SubmitLeadEnv => {
  const loaded = loadEnv(mode, process.cwd(), "");
  return {
    supabaseUrl: loaded.VITE_SUPABASE_URL || loaded.SUPABASE_URL,
    supabaseServiceKey: loaded.SUPABASE_SERVICE_ROLE_KEY,
    resendApiKey: loaded.RESEND_API_KEY,
    resendFrom: loaded.RESEND_FROM,
    resendReplyTo: loaded.RESEND_REPLY_TO,
    telegramBotToken: loaded.TELEGRAM_BOT_TOKEN,
    telegramChatFallback: loaded.TELEGRAM_CHAT_ID,
    leadsEmailFallback: loaded.LEADS_EMAIL,
    brandName: loaded.BRAND_NAME,
  };
};

/** Локальный /api/submit-lead для npm run dev — Resend ключ из .env.local */
export const devSubmitLeadPlugin = (): Plugin => ({
  name: "dev-submit-lead",
  configureServer(server) {
    const env = buildDevEnv(server.config.mode);

    server.middlewares.use(async (req, res, next) => {
      const url = req.url?.split("?")[0];
      if (url !== "/api/submit-lead") return next();

      res.setHeader("Access-Control-Allow-Origin", "*");
      res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type");

      if (req.method === "OPTIONS") {
        res.statusCode = 204;
        res.end();
        return;
      }

      if (req.method !== "POST") {
        res.statusCode = 405;
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify({ error: "Method not allowed" }));
        return;
      }

      try {
        const raw = await readBody(req);
        const body = raw ? JSON.parse(raw) : null;
        const result = await processLeadSubmission(body, env);
        res.statusCode = result.status ?? (result.ok ? 200 : 500);
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify(result));
      } catch (error) {
        res.statusCode = 500;
        res.setHeader("Content-Type", "application/json");
        res.end(
          JSON.stringify({
            ok: false,
            error: error instanceof Error ? error.message : "Ошибка обработки заявки.",
          }),
        );
      }
    });
  },
});
