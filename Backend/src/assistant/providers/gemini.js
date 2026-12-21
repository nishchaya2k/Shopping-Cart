import { GoogleGenAI } from "@google/genai";
import { ApiError } from "../../utils/ApiError.js";

// Set GEMINI_MODEL to use another model. If the model isn't found (Google
// retires old ones), the next one in FALLBACK_MODELS is tried and kept.
const DEFAULT_MODEL = "gemini-3.5-flash";
// Also used, in this order, when a model is busy (503) or out of free
// quota (429) for one call.
export const FALLBACK_MODELS = [
  "gemini-3.5-flash",
  "gemini-2.5-flash",
  "gemini-flash-latest",
  "gemini-3.1-flash-lite",
];

/* ---------- neutral messages -> Gemini contents ---------- */

const toGeminiContent = (message) => {
  if (message.role === "user") {
    return { role: "user", parts: [{ text: message.text }] };
  }

  if (message.role === "assistant") {
    // Send Gemini's own parts back untouched: they carry the thought
    // signatures newer models need to continue after a tool call
    if (Array.isArray(message.raw) && message.raw.length) {
      return { role: "model", parts: message.raw };
    }
    const parts = [];
    if (message.text) parts.push({ text: message.text });
    for (const call of message.toolCalls ?? []) {
      parts.push({
        functionCall: { id: call.id, name: call.name, args: call.args },
      });
    }
    return { role: "model", parts };
  }

  if (message.role === "tool") {
    return {
      role: "user",
      parts: message.results.map((result) => ({
        functionResponse: {
          ...(result.id ? { id: result.id } : {}),
          name: result.name,
          // Gemini wants an object here
          response: { result: result.output },
        },
      })),
    };
  }

  throw new Error(`Unknown message role: ${message.role}`);
};

export const toGeminiContents = (messages) => messages.map(toGeminiContent);

export const toGeminiTools = (tools) =>
  tools?.length
    ? [
        {
          functionDeclarations: tools.map((tool) => ({
            name: tool.name,
            description: tool.description,
            // Tools without inputs send no schema at all
            ...(Object.keys(tool.parameters?.properties ?? {}).length
              ? { parametersJsonSchema: tool.parameters }
              : {}),
          })),
        },
      ]
    : undefined;

/* ---------- errors ---------- */

export const toApiError = (error) => {
  if (error instanceof ApiError) return error;
  if (error?.name === "AbortError") return error;

  const status = Number(error?.status) || 0;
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
  if (status === 400 && /api key/i.test(error?.message ?? "")) {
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

/* ---------- provider ---------- */

// Gemini is busy or failing: worth another go
const RETRYABLE_STATUSES = [429, 500, 502, 503, 504];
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
export const thinkingConfigFor = (modelName) =>
  /^gemini-2\.5/.test(modelName)
    ? { thinkingBudget: 0 }
    : { thinkingLevel: "MINIMAL" };

const isThinkingRejected = (error) =>
  Number(error?.status) === 400 && /thinking/i.test(error?.message ?? "");

const isModelNotFound = (error) =>
  Number(error?.status) === 404 ||
  (Number(error?.status) === 400 &&
    /model.*(not found|not supported|does not exist)/i.test(
      error?.message ?? ""
    ));

export const createGeminiProvider = ({
  apiKey = process.env.GEMINI_API_KEY,
  model = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL,
  client,
  retryDelayMs = RETRY_DELAY_MS,
} = {}) => {
  if (!client && !apiKey) {
    throw new ApiError(
      503,
      "The shopping assistant isn't set up yet (GEMINI_API_KEY is missing)."
    );
  }
  const ai = client ?? new GoogleGenAI({ apiKey: apiKey?.trim() });
  // Models to try, in order. A model that isn't found is dropped for good.
  const models = [model, ...FALLBACK_MODELS.filter((m) => m !== model)];

  // Models that refused our thinking setting: they get their default
  const keepDefaultThinking = new Set();

  // One call to one model. Collects the reply's parts and streams its text.
  const attempt = async (modelName, request, onText, state) => {
    const stream = await ai.models.generateContentStream({
      ...request,
      model: modelName,
      config: {
        ...request.config,
        ...(keepDefaultThinking.has(modelName)
          ? {}
          : { thinkingConfig: thinkingConfigFor(modelName) }),
      },
    });
    for await (const chunk of stream) {
      const chunkParts = chunk.candidates?.[0]?.content?.parts ?? [];
      for (const part of chunkParts) {
        state.parts.push(part);
        if (part.text && !part.thought) {
          state.text += part.text;
          onText?.(part.text);
        }
      }
    }
  };

  const streamTurn = async ({ system, messages, tools, signal, onText }) => {
    const request = {
      contents: toGeminiContents(messages),
      config: {
        systemInstruction: system,
        tools: toGeminiTools(tools),
        // We run the tools ourselves, so we can check and cap them
        automaticFunctionCalling: { disable: true },
        abortSignal: signal,
      },
    };

    // Busy or failing models are retried once, then the next model is
    // tried, for this call only. Never retried once text has reached the
    // buyer, so an answer is never shown twice.
    let state;
    let index = 0;
    let retried = false;
    let tries = 0;
    for (;;) {
      state = { parts: [], text: "" };
      const modelName = models[index];
      tries += 1;
      try {
        await attempt(modelName, request, onText, state);
        break;
      } catch (error) {
        if (error?.name === "AbortError" || signal?.aborted) throw error;
        const nothingSent = state.text === "";
        const status = Number(error?.status) || 0;

        if (
          nothingSent &&
          isThinkingRejected(error) &&
          !keepDefaultThinking.has(modelName)
        ) {
          console.warn(`Gemini model "${modelName}" refused thinking setting`);
          keepDefaultThinking.add(modelName);
          tries -= 1;
          continue;
        }

        if (isModelNotFound(error) && models.length > 1) {
          console.warn(`Gemini model "${modelName}" not found, dropping it`);
          models.splice(index, 1);
          index = Math.min(index, models.length - 1);
          retried = false;
          tries -= 1;
          continue;
        }

        const canTryAgain =
          nothingSent &&
          RETRYABLE_STATUSES.includes(status) &&
          tries < MAX_TRIES;
        if (!canTryAgain) throw toApiError(error);

        // 429 is a per-model quota, so waiting on the same model won't help
        if (!retried && status !== 429) {
          retried = true;
          console.warn(`Gemini ${status} on "${modelName}", retrying`);
          await sleep(retryDelayMs, signal);
          continue;
        }
        if (index + 1 >= models.length) throw toApiError(error);
        index += 1;
        retried = false;
        console.warn(
          `Gemini ${status} on "${modelName}", trying "${models[index]}"`
        );
      }
    }
    const { parts, text } = state;

    const toolCalls = parts
      .filter((part) => part.functionCall)
      .map((part) => ({
        // The Gemini API may leave id out; the reply then matches by name
        id: part.functionCall.id,
        name: part.functionCall.name,
        args: part.functionCall.args ?? {},
      }));

    return { text, toolCalls, raw: parts };
  };

  return {
    name: "gemini",
    get model() {
      return models[0];
    },
    streamTurn,
  };
};
