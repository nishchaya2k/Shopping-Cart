import React from "react";
import { joinClassNames } from "../../utils/joinClassNames";

/** Tabs over the seller's orders. tabs: [{ status, label }] */
const OrderStatusTabs = ({ tabs, current, onSelect }) => (
  <nav
    aria-label="Filter orders"
    className="mb-6 flex gap-1 overflow-x-auto border-b border-ink-200"
  >
    {tabs.map(({ status, label }) => (
      <button
        key={label}
        type="button"
        onClick={() => onSelect(status)}
        aria-current={status === current ? "page" : undefined}
        className={joinClassNames(
          "-mb-px whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium transition-colors",
          status === current
            ? "border-brand-600 text-ink-900"
            : "border-transparent text-ink-500 hover:text-ink-800",
        )}
      >
        {label}
      </button>
    ))}
  </nav>
);

export default OrderStatusTabs;
