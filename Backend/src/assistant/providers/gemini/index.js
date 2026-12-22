import { GoogleGenAI } from "@google/genai";
import { ApiError } from "../../../utils/ApiError.js";
import { toGeminiContents, toGeminiTools } from "./messages.js";
import { createModelRunner, DEFAULT_MODEL } from "./modelRunner.js";

const toToolCall = ({ functionCall }) => ({
  // The Gemini API may leave id out; the reply then matches by name
  id: functionCall.id,
  name: functionCall.name,
  args: functionCall.args ?? {},
});

/**
 * Google Gemini, in the provider shape described in ../index.js.
 * Set GEMINI_MODEL to use another model.
 */
export const createGeminiProvider = ({
  apiKey = process.env.GEMINI_API_KEY,
  model = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL,
  client,
  retryDelayMs,
} = {}) => {
  if (!client && !apiKey) {
    throw new ApiError(
      503,
      "The shopping assistant isn't set up yet (GEMINI_API_KEY is missing)."
    );
  }
  const ai = client ?? new GoogleGenAI({ apiKey: apiKey?.trim() });
  const runner = createModelRunner({ model, retryDelayMs });

  const streamTurn = async ({ system, messages, tools, signal, onText }) => {
    const contents = toGeminiContents(messages);
    const config = {
      systemInstruction: system,
      tools: toGeminiTools(tools),
      // We run the tools ourselves, so we can check and cap them
      automaticFunctionCalling: { disable: true },
      abortSignal: signal,
    };

    let parts = [];
    let text = "";

    // One call to one model. Collects the reply's parts and streams its text.
    const callModel = async (modelName, modelConfig) => {
      parts = []; // a failed call may have left some behind
      const stream = await ai.models.generateContentStream({
        model: modelName,
        contents,
        config: { ...config, ...modelConfig },
      });
      for await (const chunk of stream) {
        for (const part of chunk.candidates?.[0]?.content?.parts ?? []) {
          parts.push(part);
          if (part.text && !part.thought) {
            text += part.text;
            onText?.(part.text);
          }
        }
      }
    };

    await runner.run(callModel, { signal, hasSentText: () => text !== "" });

    return {
      text,
      toolCalls: parts.filter((part) => part.functionCall).map(toToolCall),
      raw: parts,
    };
  };

  return {
    name: "gemini",
    get model() {
      return runner.current;
    },
    streamTurn,
  };
};
