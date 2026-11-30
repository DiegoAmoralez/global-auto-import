import { formatDeliveryError } from "./formatDeliveryError";
import { getConfiguredLeadsEmail, getConfiguredLeadsEmailEnabled, getConfiguredLeadsTelegram, getConfiguredLeadsTelegramEnabled } from "./leadsEmail";
import { type LeadSubmission } from "./types";

export type SubmitLeadOutcome = {
  telegramWarning?: string;
};

type SubmitLeadResponse = {
  ok?: boolean;
  error?: string;
  stored?: boolean;
  emailSent?: boolean;
  telegramSent?: boolean;
  telegramWarning?: string;
  warning?: string;
};

export class LeadSubmitError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LeadSubmitError";
  }
}

const getSubmitUrl = () => {
  const override = import.meta.env.VITE_LEAD_SUBMIT_URL?.trim();
  if (override) return override;
  return "/api/submit-lead.php";
};

const enrichSubmission = (submission: LeadSubmission): LeadSubmission => ({
  ...submission,
  leadsEmail: submission.leadsEmail?.trim() || getConfiguredLeadsEmail() || "",
  leadsEmailEnabled: submission.leadsEmailEnabled ?? getConfiguredLeadsEmailEnabled(),
  leadsTelegram: submission.leadsTelegram?.trim() || getConfiguredLeadsTelegram() || "",
  leadsTelegramEnabled: submission.leadsTelegramEnabled ?? getConfiguredLeadsTelegramEnabled(),
  pageUrl: submission.pageUrl ?? (typeof window !== "undefined" ? window.location.href : undefined),
});

const parseResponse = (payload: SubmitLeadResponse | null): SubmitLeadOutcome => {
  if (payload?.ok === false) {
    throw new LeadSubmitError(String(payload.error ?? "Не удалось отправить заявку."));
  }

  if (payload?.ok === true) {
    return { telegramWarning: payload?.telegramWarning };
  }

  throw new LeadSubmitError("Не удалось отправить заявку.");
};

/** Leads → PHP on Plesk (`/api/submit-lead.php`) or override via VITE_LEAD_SUBMIT_URL. */
export const submitLead = async (submission: LeadSubmission): Promise<SubmitLeadOutcome> => {
  if (submission.website?.trim()) {
    throw new LeadSubmitError("Не удалось отправить заявку.");
  }

  const response = await fetch(getSubmitUrl(), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(enrichSubmission(submission)),
  });

  let payload: SubmitLeadResponse | null = null;
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    try {
      payload = (await response.json()) as SubmitLeadResponse;
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    throw new LeadSubmitError(formatDeliveryError(payload?.error ?? "Не удалось отправить заявку."));
  }

  return parseResponse(payload);
};
