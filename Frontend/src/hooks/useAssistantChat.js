import { useCallback, useEffect, useRef, useState } from "react";
import { streamAssistant } from "../utils/assistantApi";

const GREETING = {
  id: "greeting",
  role: "assistant",
  text: "Hi! I can find products, compare them, add things to your cart and check on your orders. What are you looking for?",
  displays: [],
};

// What a tool is doing, shown while the answer is on its way
export const TOOL_LABELS = {
  search_products: "Searching products",
  list_categories: "Looking at categories",
  get_products: "Checking product details",
  view_cart: "Checking your cart",
  propose_add_to_cart: "Getting your cart ready",
  list_my_orders: "Checking your orders",
};

let nextId = 1;
const newId = () => `m${nextId++}`;

// Products a reply showed, so the next question can refer to them
const productsShown = (message) =>
  message.displays
    .flatMap((d) =>
      d.type === "products"
        ? d.products
        : d.type === "proposal"
          ? [d.product]
          : d.type === "cart"
            ? d.cart.items.map((i) => i.product)
            : [],
    )
    .map((p) => ({ id: p.id, title: p.title }));

// What the server gets: user and assistant text, plus products shown
const toHistory = (messages) =>
  messages
    .filter((m) => m.id !== "greeting" && (m.text || m.displays?.length))
    .map((m) =>
      m.role === "user"
        ? { role: "user", text: m.text }
        : {
            role: "assistant",
            text: [m.text, ...(m.notes ?? [])].filter(Boolean).join("\n"),
            products: productsShown(m),
          },
    );

/**
 * Chat with the shopping assistant. The chat lives only in memory, for this
 * visit; it starts over on reload or when the signed-in user changes.
 */
const useAssistantChat = (userId) => {
  const [messages, setMessages] = useState([GREETING]);
  const [busy, setBusy] = useState(false);
  const abortRef = useRef(null);

  const updateMessage = (id, change) =>
    setMessages((list) =>
      list.map((m) => (m.id === id ? { ...m, ...change(m) } : m)),
    );

  const stop = useCallback(() => abortRef.current?.abort(), []);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setMessages([GREETING]);
  }, []);

  // New user (sign in / sign out): forget the old chat
  useEffect(() => {
    reset();
  }, [userId, reset]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const send = async (text) => {
    const question = text.trim();
    if (!question || busy) return;

    const userMessage = { id: newId(), role: "user", text: question };
    const reply = {
      id: newId(),
      role: "assistant",
      text: "",
      displays: [],
      status: "Thinking",
      pending: true,
    };
    const history = toHistory([...messages, userMessage]);
    setMessages((list) => [...list, userMessage, reply]);
    setBusy(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await streamAssistant({
        messages: history,
        signal: controller.signal,
        onEvent: (event, data) => {
          if (event === "text") {
            updateMessage(reply.id, (m) => ({
              text: m.text + data.delta,
              status: null,
            }));
          } else if (event === "tool") {
            updateMessage(reply.id, () => ({
              status: TOOL_LABELS[data.name] ?? "Working",
            }));
          } else if (event === "display") {
            updateMessage(reply.id, (m) => ({
              displays: [...m.displays, { ...data, key: newId() }],
            }));
          } else if (event === "error") {
            updateMessage(reply.id, () => ({ error: data.message }));
          }
        },
      });
    } catch (err) {
      if (err.name !== "AbortError") {
        updateMessage(reply.id, () => ({ error: err.message }));
      }
    } finally {
      updateMessage(reply.id, (m) => ({
        pending: false,
        status: null,
        text:
          m.text ||
          (!m.error && !m.displays.length && controller.signal.aborted
            ? "Stopped."
            : m.text),
      }));
      if (abortRef.current === controller) abortRef.current = null;
      setBusy(false);
    }
  };

  /**
   * Note what the buyer did with a card (e.g. "Added 2 x Ring to the
   * cart"), so the next answer knows. Also marks the card as handled.
   */
  const resolveDisplay = (messageId, displayKey, outcome, note) =>
    updateMessage(messageId, (m) => ({
      displays: m.displays.map((d) =>
        d.key === displayKey ? { ...d, outcome } : d,
      ),
      notes: [...(m.notes ?? []), note],
    }));

  return { messages, busy, send, stop, reset, resolveDisplay };
};

export default useAssistantChat;
