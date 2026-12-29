import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { runAssistant } from "../assistant/agent.js";
import { parseHistory } from "../assistant/history.js";
import { getProvider } from "../assistant/providers/index.js";
import { assistantLimiter } from "../assistant/rateLimit.js";

/**
 * POST /api/v1/assistant/chat
 * Body: { messages: [{ role: "user" | "assistant", text, products? }] }
 *
 * Streams the answer as Server-Sent Events:
 *   event: text     data: { delta }
 *   event: tool     data: { name }
 *   event: display  data: { type: "products" | "cart" | "orders" | "proposal", ... }
 *   event: error    data: { message }
 *   event: done     data: {}
 *
 * Problems found before streaming starts (bad input, rate limit, assistant
 * not set up) come back as normal JSON errors.
 */
export const makeChatHandler = ({
  limiter = assistantLimiter,
  providerFactory = getProvider,
  run = runAssistant,
} = {}) =>
  asyncHandler(async (req, res) => {
    const history = parseHistory(req.body);
    const provider = providerFactory();

    const key = req.user._id.toString();
    const allowed = limiter.check(key);
    if (!allowed.ok) {
      res.set("Retry-After", String(allowed.retryAfter));
      throw new ApiError(429, allowed.message);
    }

    res.status(200).set({
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    });
    res.flushHeaders?.();

    const emit = (event, data) => {
      if (res.writableEnded || res.destroyed) return;
      res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    };

    // Stop calling the model if the buyer closes the chat or the tab, or asks
    // something new (limiter.start)
    const controller = new AbortController();
    res.on("close", () => {
      if (!res.writableFinished) controller.abort();
    });

    limiter.start(key, controller);
    try {
      const result = await run({
        user: req.user,
        history,
        provider,
        emit,
        signal: controller.signal,
      });
      controller.signal.throwIfAborted();
      emit("done", {});
      if (result?.timing) {
        console.log("Assistant timing:", JSON.stringify(result.timing));
      }
    } catch (error) {
      if (controller.signal.aborted) {
        // Only seen if this chat is still open, e.g. in another tab
        emit("error", {
          message: "Stopped, because you asked a new question.",
        });
      } else {
        if (!(error instanceof ApiError)) {
          console.error("Assistant failed:", error);
        }
        emit("error", {
          message:
            error instanceof ApiError
              ? error.message
              : "Something went wrong. Please try again.",
        });
      }
    } finally {
      limiter.finish(key, controller);
      res.end();
    }
  });

export const chat = makeChatHandler();
