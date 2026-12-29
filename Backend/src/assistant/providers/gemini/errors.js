import { ApiError } from "../../../utils/ApiError.js";

// Gemini is busy or failing: worth another go
const RETRYABLE_STATUSES = [429, 500, 502, 503, 504];

const statusOf = (error) => Number(error?.status) || 0;
const messageOf = (error) => error?.message ?? "";

export const isAbort = (error) => error?.name === "AbortError";

export const isRetryable = (error) =>
  RETRYABLE_STATUSES.includes(statusOf(error));

/** Out of quota for this model, so waiting on the same one won't help. */
export const isQuotaError = (error) => statusOf(error) === 429;

/** Google names the quota that ran out, e.g. "GenerateRequestsPerDay...". */
export const isDailyQuotaError = (error) =>
  isQuotaError(error) && /per.?day/i.test(messageOf(error));

export const isThinkingRejected = (error) =>
  statusOf(error) === 400 && /thinking/i.test(messageOf(error));

export const isModelNotFound = (error) =>
  statusOf(error) === 404 ||
  (statusOf(error) === 400 &&
    /model.*(not found|not supported|does not exist)/i.test(messageOf(error)));

/** Turns a Gemini error into an ApiError the buyer can read. */
export const toApiError = (error) => {
  if (error instanceof ApiError) return error;
  if (isAbort(error)) return error;

  const status = statusOf(error);
  // Shows in the server logs (Vercel: Logs tab) with Google's own reason
  console.error(
    `Gemini request failed (status ${status || "none"}):`,
    error?.message || error
  );

  if (status === 429) {
    return new ApiError(
      429,
      "The assistant is busy right now. Please try again in a minute."
    );
  }
  if (status === 401 || status === 403) {
    return new ApiError(
      503,
      `The assistant's Gemini API key was refused (Gemini error ${status}). Check GEMINI_API_KEY.`
    );
  }
  if (status === 400 && /api key/i.test(messageOf(error))) {
    return new ApiError(
      503,
      "The assistant's Gemini API key isn't valid. Check GEMINI_API_KEY."
    );
  }
  if (status === 404) {
    return new ApiError(
      503,
      "The assistant's Gemini model wasn't found. Check GEMINI_MODEL."
    );
  }
  return new ApiError(
    502,
    `The assistant couldn't answer right now (Gemini error ${status || "no response"}). Please try again.`
  );
};
