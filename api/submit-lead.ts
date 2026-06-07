import { envFromProcess, processLeadSubmission } from "./submitLeadCore";

type VercelRequest = {
  method?: string;
  body?: unknown;
};

type VercelResponse = {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => VercelResponse;
  json: (body: unknown) => void;
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(204).json(null);
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const result = await processLeadSubmission(req.body, envFromProcess());
  return res.status(result.status ?? (result.ok ? 200 : 500)).json(result);
}
