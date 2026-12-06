import React from "react";
import { cn } from "../../utils/cn";

/**
 * Labelled text input with an optional error message.
 * Extra props (type, value, onChange, autoComplete...) go to the <input>.
 */
const Input = ({ id, label, error, className, ...rest }) => (
  <div className={cn("flex flex-col gap-1.5", className)}>
    <label htmlFor={id} className="text-sm font-medium text-ink-800">
      {label}
    </label>
    <input
      id={id}
      aria-invalid={Boolean(error)}
      aria-describedby={error ? `${id}-error` : undefined}
      className={cn(
        "h-11 w-full rounded-lg border bg-white px-3.5 text-sm text-ink-900 placeholder:text-ink-400",
        "transition-[border-color,box-shadow] duration-150 focus:outline-none focus:ring-4",
        error
          ? "border-danger-500 focus:ring-danger-500/15"
          : "border-ink-200 focus:border-brand-500 focus:ring-brand-500/15",
      )}
      {...rest}
    />
    {error && (
      <p id={`${id}-error`} className="text-xs text-danger-600">
        {error}
      </p>
    )}
  </div>
);

export default Input;
