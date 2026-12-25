import React from "react";
import { joinClassNames } from "../../utils/joinClassNames";

/**
 * Labelled text input with an optional error message.
 * `rightElement` is shown inside the input on the right (e.g. an icon button).
 * Extra props (type, value, onChange, autoComplete...) go to the <input>.
 */
const Input = ({ id, label, error, rightElement, className, ...rest }) => (
  <div className={joinClassNames("flex flex-col gap-1.5", className)}>
    <label htmlFor={id} className="text-sm font-medium text-ink-800">
      {label}
    </label>
    <div className="relative">
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={joinClassNames(
          "h-11 w-full rounded-lg border bg-white px-3.5 text-sm text-ink-900 placeholder:text-ink-400",
          "transition-[border-color,box-shadow] duration-150 focus:outline-none focus:ring-4",
          rightElement && "pr-11",
          error
            ? "border-danger-500 focus:ring-danger-500/15"
            : "border-ink-200 focus:border-brand-500 focus:ring-brand-500/15",
        )}
        {...rest}
      />
      {rightElement && (
        <div className="absolute inset-y-0 right-1 flex items-center">
          {rightElement}
        </div>
      )}
    </div>
    {error && (
      <p id={`${id}-error`} className="text-xs text-danger-600">
        {error}
      </p>
    )}
  </div>
);

export default Input;
