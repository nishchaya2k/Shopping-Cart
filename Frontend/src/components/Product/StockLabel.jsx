import React from "react";
import { joinClassNames } from "../../utils/joinClassNames";
import { getStockState } from "../../utils/productHelpers";

const TONES = {
  success: { text: "text-brand-700", dot: "bg-brand-500" },
  warning: { text: "text-amber-700", dot: "bg-amber-500" },
  danger: { text: "text-red-600", dot: "bg-red-500" },
};

/** Colored dot with "In Stock", "Low Stock" or "Out of Stock". */
const StockLabel = ({ product, className = "gap-1.5 text-xs" }) => {
  const { label, tone } = getStockState(product);
  return (
    <span
      className={joinClassNames(
        "inline-flex shrink-0 items-center font-medium",
        TONES[tone].text,
        className,
      )}
    >
      <span
        aria-hidden
        className={joinClassNames("h-1.5 w-1.5 rounded-full", TONES[tone].dot)}
      />
      {label}
    </span>
  );
};

export default StockLabel;
