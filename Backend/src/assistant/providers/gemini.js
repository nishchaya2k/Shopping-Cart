import { GoogleGenAI } from "@google/genai";
import { ApiError } from "../../utils/ApiError.js";

// "gemini-flash-latest" always points at Google's current Flash model, so
// the app keeps working when older models are retired. Set GEMINI_MODEL to
// pin one, e.g. GEMINI_MODEL=gemini-3.5-flash
const DEFAULT_MODEL = "gemini-flash-latest";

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
            parametersJsonSchema: tool.parameters,
          })),
        },
      ]
    : undefined;

/* ---------- errors ---------- */

export const toApiError = (error) => {
  if (error instanceof ApiError) return error;
  if (error?.name === "AbortError") return error;

  const status = Number(error?.status) || 0;
  console.error("Gemini request failed:", status, error?.message);

  if (status === 429) {
    return new ApiError(
      429,
      "The assistant is busy right now. Please try again in a minute."
    );
  }
  if (status === 400 || status === 401 || status === 403) {
    return new ApiError(
      503,
      "The assistant isn't set up correctly. Please try again later."
    );
  }
  return new ApiError(
    502,
    "The assistant couldn't answer right now. Please try again."
  );
};

/* ---------- provider ---------- */

export const createGeminiProvider = ({
  apiKey = process.env.GEMINI_API_KEY,
  model = process.env.GEMINI_MODEL || DEFAULT_MODEL,
  client,
} = {}) => {
  if (!client && !apiKey) {
    throw new ApiError(
      503,
      "The shopping assistant isn't set up yet (GEMINI_API_KEY is missing)."
    );
  }
  const ai = client ?? new GoogleGenAI({ apiKey });

  const streamTurn = async ({ system, messages, tools, signal, onText }) => {
    const parts = [];
    let text = "";

    try {
      const stream = await ai.models.generateContentStream({
        model,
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

  return { name: "gemini", model, streamTurn };
};
