import mongoose from "mongoose";
import { ApiError } from "../utils/ApiError.js";
import {
  MAX_HISTORY_MESSAGES,
  MAX_HISTORY_TEXT_LENGTH,
  MAX_MESSAGE_LENGTH,
  MAX_SHOWN_PRODUCTS,
} from "./config.js";

/**
 * The browser keeps the chat for this visit and sends it with each
 * question: { messages: [{ role: "user" | "assistant", text, products? }] }.
 * products = [{ id, title }] the reply showed, so a follow-up like
 * "add the second one" still knows which product that was.
 *
 * Returns provider-neutral messages, or throws a 400.
 */
export const parseHistory = (body) => {
  const input = body?.messages;
  if (!Array.isArray(input) || input.length === 0) {
    throw new ApiError(400, "messages must be a non-empty list");
  }

  const recent = input.slice(-MAX_HISTORY_MESSAGES);
  const messages = [];

  for (const message of recent) {
    const role = message?.role;
    if (role !== "user" && role !== "assistant") {
      throw new ApiError(400, "Each message needs a role of user or assistant");
    }
    let text = typeof message.text === "string" ? message.text.trim() : "";

    if (role === "user") {
      if (!text) throw new ApiError(400, "Messages can't be empty");
      messages.push({ role, text: text.slice(0, MAX_MESSAGE_LENGTH) });
      continue;
    }

    text = text.slice(0, MAX_HISTORY_TEXT_LENGTH);
    const shown = (Array.isArray(message.products) ? message.products : [])
      .filter((p) => mongoose.isValidObjectId(p?.id))
      .slice(0, MAX_SHOWN_PRODUCTS)
      .map((p) => `${p.id}: ${String(p.title ?? "").slice(0, 120)}`);
    if (shown.length) {
      text += `\n\n[Products shown with this reply, productId: title]\n${shown.join("\n")}`;
    }
    if (text) messages.push({ role, text });
  }

  // Drop a leading assistant greeting, and make sure we end on a question
  while (messages.length && messages[0].role === "assistant") messages.shift();
  const last = messages.at(-1);
  if (!last || last.role !== "user") {
    throw new ApiError(400, "The last message must be the buyer's question");
  }
  if (input.at(-1)?.text?.trim().length > MAX_MESSAGE_LENGTH) {
    throw new ApiError(
      400,
      `Please keep your message under ${MAX_MESSAGE_LENGTH} characters`
    );
  }
  return messages;
};
