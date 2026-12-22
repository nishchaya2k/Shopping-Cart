import { ApiError } from "../../utils/ApiError.js";
import { ASSISTANT_PROVIDER } from "../config.js";
import { createGeminiProvider } from "./gemini/index.js";

/**
 * Every provider has the same shape, so the assistant doesn't care which
 * one it talks to:
 *
 *   provider.streamTurn({ system, messages, tools, signal, onText })
 *     -> Promise<{ text, toolCalls: [{ id, name, args }], raw }>
 *
 * messages use a provider-neutral format:
 *   { role: "user", text }
 *   { role: "assistant", text, toolCalls?, raw? }   raw = the provider's own
 *                                                    copy of the reply, sent
 *                                                    back as-is if present
 *   { role: "tool", results: [{ id, name, output }] }
 *
 * tools: [{ name, description, parameters }] with JSON Schema parameters.
 * onText(delta) is called as reply text streams in.
 * Errors should be thrown as ApiError (e.g. 429 when the provider is busy).
 */
const PROVIDERS = {
  gemini: createGeminiProvider,
};

let cached;

export const getProvider = () => {
  if (cached) return cached;

  const create = PROVIDERS[ASSISTANT_PROVIDER];
  if (!create) {
    throw new ApiError(
      503,
      `Unknown ASSISTANT_PROVIDER "${ASSISTANT_PROVIDER}". Use one of: ${Object.keys(PROVIDERS).join(", ")}`
    );
  }
  cached = create();
  return cached;
};
