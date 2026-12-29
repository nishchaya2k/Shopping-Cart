import { MAX_TOOL_CALLS_PER_STEP, MAX_TOOL_STEPS } from "./config.js";
import { buildSystemPrompt } from "./prompt.js";
import { runTool, toolDefinitions } from "./tools/index.js";

/**
 * Answers the buyer's latest message. Runs the model, then any tools it asks
 * for, and repeats until it answers in text or hits MAX_TOOL_STEPS.
 *
 * history: provider-neutral messages, ending with the buyer's question
 * emit(event, data): sends a streaming event to the browser
 *   "text"   { delta }          reply text as it arrives
 *   "tool"   { name }           a tool is running (for a "Searching..." hint)
 *   "display" { type, ... }     cards to draw (products, cart, orders, proposal)
 *
 * The result's timing says where the time went, in milliseconds.
 */
export const runAssistant = async ({
  user,
  history,
  provider,
  emit,
  signal,
  maxSteps = MAX_TOOL_STEPS,
  tools = toolDefinitions,
  executeTool = runTool,
}) => {
  const system = buildSystemPrompt();
  const messages = [...history];
  const ctx = { user };
  let toolCallCount = 0;
  let sentText = false;
  const startedAt = Date.now();
  const timing = { modelCalls: 0, modelMs: 0, toolMs: 0, firstTextMs: null };

  for (let step = 0; step <= maxSteps; step += 1) {
    // Last round: no tools, so the model has to answer with what it has
    const lastRound = step === maxSteps;
    let roundText = false;
    const modelStartedAt = Date.now();
    const reply = await provider.streamTurn({
      system: lastRound
        ? `${system}\n\nYou can't look anything else up for this question. Answer now with what you found, and say if something is missing.`
        : system,
      messages,
      tools: lastRound ? [] : tools,
      signal,
      onText: (delta) => {
        // Text from an earlier round (e.g. "Let me look.") stays its own
        // paragraph
        const separator = sentText && !roundText ? "\n\n" : "";
        timing.firstTextMs ??= Date.now() - startedAt;
        roundText = true;
        sentText = true;
        emit("text", { delta: separator + delta });
      },
    });

    timing.modelCalls += 1;
    timing.modelMs += Date.now() - modelStartedAt;

    if (!reply.toolCalls.length || lastRound) {
      return { text: reply.text, steps: step, toolCallCount, timing };
    }

    messages.push({
      role: "assistant",
      text: reply.text,
      toolCalls: reply.toolCalls,
      raw: reply.raw,
    });

    if (signal?.aborted) return { aborted: true };

    // The lookups only read data, so they can run side by side
    const toolsStartedAt = Date.now();
    const lookups = await Promise.all(
      reply.toolCalls.map(async (call, index) => {
        if (index >= MAX_TOOL_CALLS_PER_STEP) {
          return {
            output: { error: "Too many lookups at once. Ask for fewer." },
          };
        }
        emit("tool", { name: call.name });
        toolCallCount += 1;
        return executeTool(call.name, call.args, ctx);
      })
    );
    timing.toolMs += Date.now() - toolsStartedAt;
    if (signal?.aborted) return { aborted: true };

    // Cards and results keep the order the model asked in
    for (const { display } of lookups) {
      if (display) emit("display", display);
    }
    messages.push({
      role: "tool",
      results: reply.toolCalls.map(({ id, name }, index) => ({
        id,
        name,
        output: lookups[index].output,
      })),
    });
  }

  // Not reached: the last round always returns
  return { text: "", steps: maxSteps, toolCallCount, timing };
};
