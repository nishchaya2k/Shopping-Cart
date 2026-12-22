import React, { Suspense, lazy, useCallback, useState } from "react";
import { useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { FiMessageCircle } from "react-icons/fi";

import ErrorBoundary from "../Layout/ErrorBoundary";
import useAssistantChat from "../../hooks/useAssistantChat";

// Downloaded the first time someone opens the assistant
const AssistantPanel = lazy(() => import("./AssistantPanel"));

// Buyer pages only: no assistant while signing in, checking out or selling
const HIDDEN_ON = [/^\/login/, /^\/register/, /^\/checkout/, /^\/seller/];

const LoadError = () => (
  <p
    role="alert"
    className="fixed bottom-5 right-5 z-40 rounded-2xl border border-ink-200 bg-white p-4 text-sm text-ink-700 shadow-card-hover"
  >
    The assistant couldn't load. Please refresh the page.
  </p>
);

/**
 * Floating shopping assistant: a round button at the bottom right that opens
 * a chat panel. The chat and the unsent text live here, not in the panel, so
 * closing the panel keeps them.
 */
const AssistantWidget = () => {
  const { pathname } = useLocation();
  const { user, checking } = useSelector((state) => state.auth);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const chat = useAssistantChat(user?.id ?? null);
  const close = useCallback(() => setOpen(false), []);

  const hidden = HIDDEN_ON.some((pattern) => pattern.test(pathname));
  if (hidden || checking) return null;

  if (open) {
    return (
      <ErrorBoundary fallback={<LoadError />}>
        <Suspense fallback={null}>
          <AssistantPanel
            signedIn={Boolean(user)}
            chat={chat}
            draft={draft}
            onDraftChange={setDraft}
            onClose={close}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      aria-label="Open shopping assistant"
      className="fixed bottom-5 right-5 z-40 inline-flex h-14 items-center gap-2 rounded-full bg-ink-900 px-5 text-sm font-medium text-white shadow-card-hover transition-transform duration-200 ease-smooth hover:scale-[1.03] hover:bg-ink-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/45 focus-visible:ring-offset-2 motion-reduce:hover:scale-100"
    >
      <FiMessageCircle className="h-5 w-5" />
      <span className="hidden sm:inline">Ask the assistant</span>
    </button>
  );
};

export default AssistantWidget;
