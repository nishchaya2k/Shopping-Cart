import { GoogleGenAI } from "@google/genai";
import { ApiError } from "../../utils/ApiError.js";

// Set GEMINI_MODEL to use another model. If the model isn't found (Google
// retires old ones), the next one in FALLBACK_MODELS is tried and kept.
const DEFAULT_MODEL = "gemini-3.5-flash";
export const FALLBACK_MODELS = [
  "gemini-3.5-flash",
  "gemini-flash-latest",
  "gemini-2.5-flash",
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

  // Starts the stream, moving on to the next model if one isn't found.
  // Nothing has been sent to the buyer yet at this point.
  const openStream = async (request) => {
    for (;;) {
      try {
        return await ai.models.generateContentStream({
          ...request,
          model: models[0],
        });
      } catch (error) {
        if (!isModelNotFound(error) || models.length === 1) throw error;
        console.warn(
          `Gemini model "${models[0]}" not found, trying "${models[1]}"`
        );
        models.shift();
      }
    }
  };

  const streamTurn = async ({ system, messages, tools, signal, onText }) => {
    const parts = [];
    let text = "";

    try {
      const stream = await openStream({
        contents: toGeminiContents(messages),
        config: {
          systemInstruction: system,
          tools: toGeminiTools(tools),
          // We run the tools ourselves, so we can check and cap them
          automaticFunctionCalling: { disable: true },
          abortSignal: signal,
        },
      });

      for await (const chunk of stream) {
        const chunkParts = chunk.candidates?.[0]?.content?.parts ?? [];
        for (const part of chunkParts) {
          parts.push(part);
          if (part.text && !part.thought) {
            text += part.text;
            onText?.(part.text);
          }
        }
      }
    } catch (error) {
      throw toApiError(error);
    }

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
