import { getAccessToken } from "./tokenStorage";
import { refreshSession, SESSION_EXPIRED } from "./session";
import { BASE_URL } from "../config/api";

const postChat = (token, messages, signal) =>
  fetch(`${BASE_URL}/assistant/chat`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      Accept: "text/event-stream",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ messages }),
    signal,
  });

/**
 * Sends the chat to POST /assistant/chat and reads the streamed answer
 * (Server-Sent Events). onEvent(event, data) is called for each event:
 * "text" { delta }, "tool" { name }, "display" { type, ... },
 * "error" { message }, "done" {}.
 *
 * Throws for errors before the answer starts (signed out, rate limit...).
 */
export const streamAssistant = async ({ messages, signal, onEvent }) => {
  const token = getAccessToken();
  let response;
  try {
    response = await postChat(token, messages, signal);
    if (response.status === 401 && token && (await refreshSession(token))) {
      response = await postChat(getAccessToken(), messages, signal);
    }
  } catch (err) {
    if (err.name === "AbortError") throw err;
    throw new Error("Can't reach the assistant. Please try again later.");
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const error = new Error(
      response.status === 401
        ? SESSION_EXPIRED
        : body?.message || "The assistant couldn't answer. Please try again.",
    );
    error.status = response.status;
    throw error;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  const handleBlock = (block) => {
    let event = "message";
    const data = [];
    for (const line of block.split("\n")) {
      if (line.startsWith("event:")) event = line.slice(6).trim();
      else if (line.startsWith("data:")) data.push(line.slice(5).trimStart());
    }
    if (!data.length) return;
    try {
      onEvent(event, JSON.parse(data.join("\n")));
    } catch {
      // ignore a malformed event
    }
  };

  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let index;
    while ((index = buffer.indexOf("\n\n")) !== -1) {
      handleBlock(buffer.slice(0, index));
      buffer = buffer.slice(index + 2);
    }
  }
  if (buffer.trim()) handleBlock(buffer);
};
