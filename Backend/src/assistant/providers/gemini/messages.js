/* Turns our provider-neutral messages and tools into Gemini's format. */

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
