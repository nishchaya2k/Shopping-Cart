import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  FiMessageCircle,
  FiRefreshCw,
  FiSend,
  FiSquare,
  FiX,
} from "react-icons/fi";

import AssistantMessage from "./AssistantMessage";
import Button from "../ui/Button";
import IconButton from "../ui/IconButton";
import useAssistantChat from "../../hooks/useAssistantChat";
import { cn } from "../../utils/cn";

// Must match MAX_MESSAGE_LENGTH in Backend/src/assistant/config.js
const MAX_MESSAGE_LENGTH = 1000;

// Buyer pages only: no assistant while signing in, checking out or selling
const HIDDEN_ON = [/^\/login/, /^\/register/, /^\/checkout/, /^\/seller/];

const SUGGESTIONS = [
  "Find a gift under $50",
  "Compare your best rated jackets",
  "What's in my cart?",
  "Where is my last order?",
];

/**
 * Floating shopping assistant: a round button at the bottom right that opens
 * a chat panel (full screen on phones).
 */
const AssistantWidget = () => {
  const { pathname } = useLocation();
  const { user, checking } = useSelector((state) => state.auth);
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const chat = useAssistantChat(user?._id ?? user?.id ?? null);
  const listRef = useRef(null);
  const inputRef = useRef(null);

  const hidden = HIDDEN_ON.some((pattern) => pattern.test(pathname));

  // Keep the newest message in view
  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [chat.messages, open]);

  useEffect(() => {
    if (open && user) inputRef.current?.focus();
  }, [open, user]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (hidden || checking) return null;

  const send = (text) => {
    if (!text.trim() || chat.busy) return;
    chat.send(text);
    setInput("");
  };

  const onSubmit = (event) => {
    event.preventDefault();
    send(input);
  };

  const onKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      send(input);
    }
  };

  // On phones the panel covers the page, so close it when a card opens a page
  const onOpenLink = () => {
    if (window.matchMedia("(max-width: 639px)").matches) setOpen(false);
  };

  const onlyGreeting = chat.messages.length === 1;

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open shopping assistant"
          className="fixed bottom-5 right-5 z-40 inline-flex h-14 items-center gap-2 rounded-full bg-ink-900 px-5 text-sm font-medium text-white shadow-card-hover transition-transform duration-200 ease-smooth hover:scale-[1.03] hover:bg-ink-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/45 focus-visible:ring-offset-2 motion-reduce:hover:scale-100"
        >
          <FiMessageCircle className="h-5 w-5" />
          <span className="hidden sm:inline">Ask the assistant</span>
        </button>
      )}

      {open && (
        <section
          role="dialog"
          aria-label="Shopping assistant"
          className={cn(
            "fixed inset-0 z-50 flex flex-col bg-white animate-slide-in-up",
            "sm:inset-auto sm:bottom-5 sm:right-5 sm:h-[min(640px,calc(100vh-2.5rem))] sm:w-[400px] sm:rounded-2xl sm:border sm:border-ink-200 sm:shadow-card-hover",
          )}
        >
          <header className="flex items-center justify-between border-b border-ink-100 px-4 py-3">
            <div>
              <h2 className="text-sm font-semibold text-ink-900">
                Shopping assistant
              </h2>
              <p className="text-2xs text-ink-500">
                AI answers can be wrong. Check details before you buy.
              </p>
            </div>
            <div className="flex items-center gap-1">
              {user && !onlyGreeting && (
                <IconButton
                  size="sm"
                  aria-label="Start a new chat"
                  title="New chat"
                  onClick={chat.reset}
                >
                  <FiRefreshCw className="h-4 w-4" />
                </IconButton>
              )}
              <IconButton
                size="sm"
                aria-label="Close assistant"
                onClick={() => setOpen(false)}
              >
                <FiX className="h-4 w-4" />
              </IconButton>
            </div>
          </header>

          {!user ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                <FiMessageCircle className="h-5 w-5" />
              </span>
              <p className="text-sm font-medium text-ink-900">
                Sign in to chat with the assistant
              </p>
              <p className="text-xs text-ink-500">
                It can find products, fill your cart and check your orders.
              </p>
              <Link to="/login" state={{ from: pathname }}>
                <Button variant="brand" size="sm">
                  Sign in
                </Button>
              </Link>
            </div>
          ) : (
            <>
              <div
                ref={listRef}
                className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4"
                aria-live="polite"
              >
                {chat.messages.map((message) => (
                  <AssistantMessage
                    key={message.id}
                    message={message}
                    onOpen={onOpenLink}
                    onResolveDisplay={chat.resolveDisplay}
                  />
                ))}
                {onlyGreeting && (
                  <div className="flex flex-wrap gap-2">
                    {SUGGESTIONS.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => send(suggestion)}
                        className="rounded-full border border-ink-200 bg-white px-3 py-1.5 text-xs text-ink-700 transition-colors hover:border-ink-300 hover:bg-ink-50"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <form
                onSubmit={onSubmit}
                className="flex items-end gap-2 border-t border-ink-100 p-3"
              >
                <label htmlFor="assistant-input" className="sr-only">
                  Message the shopping assistant
                </label>
                <textarea
                  id="assistant-input"
                  ref={inputRef}
                  rows={1}
                  value={input}
                  maxLength={MAX_MESSAGE_LENGTH}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={onKeyDown}
                  placeholder="Ask about products, your cart or orders"
                  className="max-h-28 min-h-[40px] flex-1 resize-none rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-[13px] text-ink-900 placeholder:text-ink-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                />
                {chat.busy ? (
                  <IconButton
                    variant="outline"
                    aria-label="Stop answering"
                    onClick={chat.stop}
                  >
                    <FiSquare className="h-4 w-4" />
                  </IconButton>
                ) : (
                  <IconButton
                    type="submit"
                    variant="solid"
                    aria-label="Send"
                    disabled={!input.trim()}
                  >
                    <FiSend className="h-4 w-4" />
                  </IconButton>
                )}
              </form>
            </>
          )}
        </section>
      )}
    </>
  );
};

export default AssistantWidget;
