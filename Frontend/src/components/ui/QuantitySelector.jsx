import React from "react";
import { FiMinus, FiPlus } from "react-icons/fi";
import { joinClassNames } from "../../utils/joinClassNames";

const SIZES = {
  sm: { box: "h-9 rounded-lg", button: "w-8", icon: "h-3.5 w-3.5" },
  lg: { box: "h-12 rounded-xl", button: "w-11", icon: "h-4 w-4" },
};

/**
 * − [n] + control. Calls onChange with the new number.
 */
const QuantitySelector = ({
  value,
  onChange,
  min = 1,
  max = Infinity,
  size = "lg",
  disabled = false,
  label = "quantity",
  className,
}) => {
  const sizeClasses = SIZES[size];
  const buttonClass = joinClassNames(
    "inline-flex h-full items-center justify-center text-ink-600 transition-colors hover:text-ink-900 disabled:opacity-40",
    sizeClasses.button,
  );

  return (
    <div
      className={joinClassNames(
        "inline-flex items-center border border-ink-200 bg-white",
        sizeClasses.box,
        className,
      )}
    >
      <button
        type="button"
        aria-label={`Decrease ${label}`}
        className={buttonClass}
        disabled={disabled || value <= min}
        onClick={() => onChange(value - 1)}
      >
        <FiMinus className={sizeClasses.icon} />
      </button>
      <span className="min-w-[2ch] text-center text-sm font-semibold tabular-nums text-ink-900">
        {value}
      </span>
      <button
        type="button"
        aria-label={`Increase ${label}`}
        className={buttonClass}
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
      >
        <FiPlus className={sizeClasses.icon} />
      </button>
    </div>
  );
};

export default QuantitySelector;
