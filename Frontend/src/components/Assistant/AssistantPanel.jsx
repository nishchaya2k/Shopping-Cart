import React from "react";
import { Link, useLocation } from "react-router-dom";
import { FiMessageCircle, FiRefreshCw, FiX } from "react-icons/fi";

import AssistantInput from "./AssistantInput";
import AssistantMessageList from "./AssistantMessageList";
import Button from "../ui/Button";
import IconButton from "../ui/IconButton";
import useEscapeKey from "../../hooks/useEscapeKey";
import { joinClassNames } from "../../utils/joinClassNames";

/** What guests see instead of the chat. */
const AssistantSignIn = () => {
  const { pathname } = useLocation();
  return (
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
  );
};

const PHONE_SCREEN = "(max-width: 639px)";

/** The open chat: a card in the corner, or the full screen on phones. */
const AssistantPanel = ({ signedIn, chat, draft, onDraftChange, onClose }) => {
  useEscapeKey(true, onClose);

  const send = (text) => {
    if (!text.trim() || chat.busy) return;
    chat.send(text);
    onDraftChange("");
  };

  // On phones the panel covers the page, so close it when a card opens a page
  const onOpenLink = () => {
    if (window.matchMedia(PHONE_SCREEN).matches) onClose();
  };

  return (
    <section
      role="dialog"
      aria-label="Shopping assistant"
      className={joinClassNames(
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
          {signedIn && !chat.isNew && (
            <IconButton
              size="sm"
              aria-label="Start a new chat"
              title="New chat"
              onClick={chat.reset}
            >
              <FiRefreshCw className="h-4 w-4" />
            </IconButton>
          )}
          <IconButton size="sm" aria-label="Close assistant" onClick={onClose}>
            <FiX className="h-4 w-4" />
          </IconButton>
        </div>
      </header>

      {signedIn ? (
        <>
          <AssistantMessageList
            chat={chat}
            onSuggestion={send}
            onOpenLink={onOpenLink}
          />
          <AssistantInput
            value={draft}
            onChange={onDraftChange}
            onSend={() => send(draft)}
            busy={chat.busy}
            onStop={chat.stop}
          />
        </>
      ) : (
        <AssistantSignIn />
      )}
    </section>
  );
};

export default AssistantPanel;
