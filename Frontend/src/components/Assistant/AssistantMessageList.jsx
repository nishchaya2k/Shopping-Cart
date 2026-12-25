import React, { useEffect, useRef } from "react";
import AssistantMessage from "./AssistantMessage";

const SUGGESTIONS = [
  "Find a gift under $50",
  "Compare your best rated jackets",
  "What's in my cart?",
  "Where is my last order?",
];

/** The conversation, with example questions while it's still empty. */
const AssistantMessageList = ({ chat, onSuggestion, onOpenLink }) => {
  const listRef = useRef(null);

  // Keep the newest message in view
  useEffect(() => {
    listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [chat.messages]);

  return (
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
      {chat.isNew && (
        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => onSuggestion(suggestion)}
              className="rounded-full border border-ink-200 bg-white px-3 py-1.5 text-xs text-ink-700 transition-colors hover:border-ink-300 hover:bg-ink-50"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default AssistantMessageList;
