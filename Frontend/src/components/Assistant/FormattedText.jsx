import React from "react";

// **bold** inside a line
const renderInline = (text) =>
  text.split(/(\*\*[^*]+\*\*)/g).map((part, index) =>
    part.startsWith("**") && part.endsWith("**") && part.length > 4 ? (
      <strong key={index} className="font-semibold text-ink-900">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <React.Fragment key={index}>{part}</React.Fragment>
    ),
  );

/**
 * Shows the assistant's reply. Supports what the assistant is asked to use:
 * paragraphs, "- " / "* " / "1. " list items and **bold**. Everything is
 * rendered as text, never as HTML.
 */
const FormattedText = ({ text }) => {
  const blocks = [];
  let list = null;

  text.split("\n").forEach((rawLine, index) => {
    const line = rawLine.trimEnd();
    const item = line.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)$/);
    if (item) {
      if (!list) {
        list = { type: "list", items: [], key: index };
        blocks.push(list);
      }
      list.items.push(item[1]);
      return;
    }
    list = null;
    if (line.trim()) blocks.push({ type: "p", text: line, key: index });
  });

  return (
    <div className="space-y-2">
      {blocks.map((block) =>
        block.type === "list" ? (
          <ul key={block.key} className="list-disc space-y-1 pl-5">
            {block.items.map((itemText, index) => (
              <li key={index}>{renderInline(itemText)}</li>
            ))}
          </ul>
        ) : (
          <p key={block.key}>{renderInline(block.text)}</p>
        ),
      )}
    </div>
  );
};

export default FormattedText;
