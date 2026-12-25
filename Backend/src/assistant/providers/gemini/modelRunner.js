import {
  isAbort,
  isModelNotFound,
  isQuotaError,
  isRetryable,
  isThinkingRejected,
  toApiError,
} from "./errors.js";

export const DEFAULT_MODEL = "gemini-3.5-flash";
// Tried in this order when a model isn't found (Google retires old ones), is
// busy (503) or is out of free quota (429).
const FALLBACK_MODELS = [
  "gemini-3.5-flash",
  "gemini-2.5-flash",
  "gemini-flash-latest",
  "gemini-3.1-flash-lite",
];

const RETRY_DELAY_MS = 1000;
// Most calls to Gemini for one step of an answer, across retries and models
const MAX_TRIES = 5;

const sleep = (ms, signal) =>
  new Promise((resolve) => {
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      resolve();
    });
  });

// Shopping answers don't need long reasoning, and thinking is what makes a
// reply slow to start. Gemini 2.5 turns it off with a budget of 0; newer
// models take a level instead.
const thinkingConfigFor = (modelName) =>
  /^gemini-2\.5/.test(modelName)
    ? { thinkingBudget: 0 }
    : { thinkingLevel: "MINIMAL" };

/**
 * Picks which Gemini model answers, and what to do when one fails.
 * Remembers between calls which models don't exist and which ones refuse
 * the thinking setting.
 */
export const createModelRunner = ({
  model = DEFAULT_MODEL,
  retryDelayMs = RETRY_DELAY_MS,
} = {}) => {
  const allModels = [model, ...FALLBACK_MODELS.filter((m) => m !== model)];
  const missing = new Set();
  // Models that refused our thinking setting: they get their default
  const keepDefaultThinking = new Set();

  const availableModels = () => allModels.filter((m) => !missing.has(m));

  /**
   * Runs callModel(modelName, config) until one call succeeds. Busy or
   * failing models are retried once, then the next model is tried, for this
   * call only. Never retried once hasSentText() is true, so an answer is
   * never shown twice.
   */
  const run = async (callModel, { signal, hasSentText }) => {
    const models = availableModels();
    let index = 0;
    let retried = false;
    let tries = 0;

    for (;;) {
      const modelName = models[index];
      try {
        const config = keepDefaultThinking.has(modelName)
          ? {}
          : { thinkingConfig: thinkingConfigFor(modelName) };
        return await callModel(modelName, config);
      } catch (error) {
        if (isAbort(error) || signal?.aborted) throw error;

        // These two don't count as a try: the model never started answering
        if (
          isThinkingRejected(error) &&
          !hasSentText() &&
          !keepDefaultThinking.has(modelName)
        ) {
          console.warn(`Gemini model "${modelName}" refused thinking setting`);
          keepDefaultThinking.add(modelName);
          continue;
        }
        if (isModelNotFound(error) && models.length > 1) {
          console.warn(`Gemini model "${modelName}" not found, dropping it`);
          missing.add(modelName);
          models.splice(index, 1);
          index = Math.min(index, models.length - 1);
          retried = false;
          continue;
        }

        tries += 1;
        if (hasSentText() || !isRetryable(error) || tries >= MAX_TRIES) {
          throw toApiError(error);
        }

        if (!retried && !isQuotaError(error)) {
          retried = true;
          console.warn(`Gemini ${error.status} on "${modelName}", retrying`);
          await sleep(retryDelayMs, signal);
          continue;
        }

        if (index + 1 >= models.length) throw toApiError(error);
        index += 1;
        retried = false;
        console.warn(
          `Gemini ${error.status} on "${modelName}", trying "${models[index]}"`
        );
      }
    }
  };

  return {
    run,
    /** The model that is tried first. */
    get current() {
      return availableModels()[0];
    },
  };
};
