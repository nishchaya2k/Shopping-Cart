import React, { useEffect, useRef } from "react";
import { FiSend, FiSquare } from "react-icons/fi";
import IconButton from "../ui/IconButton";

// Must match MAX_MESSAGE_LENGTH in Backend/src/assistant/config.js
const MAX_MESSAGE_LENGTH = 1000;

/** Text box with a Send button, or Stop while an answer is coming in. */
const AssistantComposer = ({ value, onChange, onSend, busy, onStop }) => {
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current.focus();
  }, []);

  const onSubmit = (event) => {
    event.preventDefault();
    onSend();
  };

  // Enter sends, Shift + Enter starts a new line
  const onKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) onSubmit(event);
  };

  return (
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
        value={value}
        maxLength={MAX_MESSAGE_LENGTH}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={onKeyDown}
        placeholder="Ask about products, your cart or orders"
        className="max-h-28 min-h-[40px] flex-1 resize-none rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-[13px] text-ink-900 placeholder:text-ink-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
      />
      {busy ? (
        <IconButton
          variant="outline"
          aria-label="Stop answering"
          onClick={onStop}
        >
          <FiSquare className="h-4 w-4" />
        </IconButton>
      ) : (
        <IconButton
          type="submit"
          variant="solid"
          aria-label="Send"
          disabled={!value.trim()}
        >
          <FiSend className="h-4 w-4" />
        </IconButton>
      )}
    </form>
  );
};

export default AssistantComposer;
