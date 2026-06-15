import { supabase } from "@/lib/cms/supabase";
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
  return "/api/submit-lead";
};

const usesSupabaseEdgeFunction = () => {
  const url = import.meta.env.VITE_LEAD_SUBMIT_URL?.trim() ?? "";
  return url.includes(".supabase.co/functions/v1/");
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

const postToApi = async (submission: LeadSubmission): Promise<SubmitLeadOutcome> => {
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

const invokeEdgeFunction = async (submission: LeadSubmission): Promise<SubmitLeadOutcome> => {
  const { data, error } = await supabase.functions.invoke("submit-lead", {
    body: enrichSubmission(submission),
  });

  const payload = (data ?? null) as SubmitLeadResponse | null;

  if (payload && (payload.ok === true || payload.ok === false || payload.error)) {
    return parseResponse(payload);
  }

  if (error) {
    throw new LeadSubmitError(formatDeliveryError(error.message || "Edge Function submit-lead недоступна."));
  }

  return parseResponse(payload);
};

/** Resend + Telegram: локально /api/submit-lead (Vite), на проде — Edge Function. */
export const submitLead = async (submission: LeadSubmission): Promise<SubmitLeadOutcome> => {
  if (submission.website?.trim()) {
    throw new LeadSubmitError("Не удалось отправить заявку.");
  }

  if (usesSupabaseEdgeFunction()) {
    return invokeEdgeFunction(submission);
  }

  try {
    return await postToApi(submission);
  } catch (apiError: unknown) {
    if (!(apiError instanceof LeadSubmitError)) {
      throw apiError;
    }

    const retryable =
      apiError.message.includes("404") ||
      apiError.message.includes("Сервис отправки недоступен") ||
      apiError.message.includes("Failed to fetch");

    if (!retryable) {
      throw apiError;
    }

    try {
      return await invokeEdgeFunction(submission);
    } catch {
      throw apiError;
    }
  }
};
