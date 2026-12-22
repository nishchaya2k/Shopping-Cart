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

  for (let step = 0; step <= maxSteps; step += 1) {
    // Last round: no tools, so the model has to answer with what it has
    const lastRound = step === maxSteps;
    let roundText = false;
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
        roundText = true;
        sentText = true;
        emit("text", { delta: separator + delta });
      },
    });

    if (!reply.toolCalls.length || lastRound) {
      return { text: reply.text, steps: step, toolCallCount };
    }

    messages.push({
      role: "assistant",
      text: reply.text,
      toolCalls: reply.toolCalls,
      raw: reply.raw,
    });

    const results = [];
    for (const [index, call] of reply.toolCalls.entries()) {
      if (signal?.aborted) return { aborted: true };

      if (index >= MAX_TOOL_CALLS_PER_STEP) {
        results.push({
          id: call.id,
          name: call.name,
          output: { error: "Too many lookups at once. Ask for fewer." },
        });
        continue;
      }

      emit("tool", { name: call.name });
      toolCallCount += 1;
      const { output, display } = await executeTool(call.name, call.args, ctx);
      if (display) emit("display", display);
      results.push({ id: call.id, name: call.name, output });
    }
    messages.push({ role: "tool", results });
  }

  // Not reached: the last round always returns
  return { text: "", steps: maxSteps, toolCallCount };
};
