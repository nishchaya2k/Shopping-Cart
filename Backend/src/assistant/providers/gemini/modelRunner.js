import {
  isAbort,
  isDailyQuotaError,
  isModelNotFound,
  isQuotaError,
  isRetryable,
  isThinkingRejected,
  toApiError,
} from "./errors.js";

// Flash-Lite is the quickest Gemini model, and its free quota is far bigger
// than the full Flash models' (see README.md)
export const DEFAULT_MODEL = "gemini-3.5-flash-lite";
// Tried in this order when a model isn't found (Google retires old ones), is
// busy (503) or is out of free quota (429).
const FALLBACK_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
  "gemini-3.6-flash",
  "gemini-flash-latest",
];

// Wait before asking the same busy models a second time
const RETRY_DELAY_MS = 1000;
// A model that just failed goes to the back of the line for this long, so the
// next calls don't lose time on it again
const REST_AFTER_BUSY_MS = 30 * 1000;
const REST_AFTER_QUOTA_MS = 60 * 1000;
const REST_AFTER_DAILY_QUOTA_MS = 60 * 60 * 1000;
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

const restTimeFor = (error) => {
  if (isDailyQuotaError(error)) return REST_AFTER_DAILY_QUOTA_MS;
  if (isQuotaError(error)) return REST_AFTER_QUOTA_MS;
  return REST_AFTER_BUSY_MS;
};

/**
 * Picks which Gemini model answers, and what to do when one fails.
 * Remembers between calls which models don't exist, which ones just failed
 * and which ones refuse the thinking setting.
 */
export const createModelRunner = ({
  model = DEFAULT_MODEL,
  retryDelayMs = RETRY_DELAY_MS,
  now = () => Date.now(),
} = {}) => {
  const allModels = [model, ...FALLBACK_MODELS.filter((m) => m !== model)];
  const missing = new Set();
  const restingUntil = new Map(); // model -> time
  // Models that refused our thinking setting: they get their default
  const keepDefaultThinking = new Set();

  const isResting = (m) => (restingUntil.get(m) ?? 0) > now();

  // Models that failed a moment ago come last
  const modelsToTry = () => {
    const models = allModels.filter((m) => !missing.has(m));
    return [
      ...models.filter((m) => !isResting(m)),
      ...models.filter(isResting),
    ];
  };

  /**
   * Runs callModel(modelName, config) until one call succeeds. When a model
   * is busy or failing the next one is tried straight away; once all have
   * failed, the busy ones get another go after a short wait. Never retried
   * once hasSentText() is true, so an answer is never shown twice.
   */
  const run = async (callModel, { signal, hasSentText }) => {
    let queue = modelsToTry();
    let busy = []; // failed, but may work on a second go
    let tries = 0;

    for (;;) {
      const modelName = queue[0];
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
        if (isModelNotFound(error) && queue.length > 1) {
          console.warn(`Gemini model "${modelName}" not found, dropping it`);
          missing.add(modelName);
          queue.shift();
          continue;
        }

        tries += 1;
        if (isRetryable(error)) {
          restingUntil.set(modelName, now() + restTimeFor(error));
          if (!isQuotaError(error)) busy.push(modelName);
        }
        if (hasSentText() || !isRetryable(error) || tries >= MAX_TRIES) {
          throw toApiError(error);
        }

        queue.shift();
        if (!queue.length) {
          if (!busy.length) throw toApiError(error);
          await sleep(retryDelayMs, signal);
          queue = busy;
          busy = [];
        }
        console.warn(
          `Gemini ${error.status} on "${modelName}", trying "${queue[0]}"`
        );
      }
    }
  };

  return {
    run,
    /** The model that is tried first. */
    get current() {
      return modelsToTry()[0];
    },
  };
};
