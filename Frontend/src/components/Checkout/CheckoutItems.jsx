import React from "react";
import { formatCurrency } from "../../utils/format";

/** Compact list of items: image, title, quantity, line price. */
const CheckoutItems = ({ items }) => (
  <ul className="divide-y divide-ink-100">
    {items.map(({ id, title, image, price, quantity }) => (
      <li key={id} className="flex items-center gap-3 py-3">
        <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-ink-50">
          <img
            src={image}
            alt=""
            className="h-[75%] w-[75%] object-contain mix-blend-multiply"
          />
        </span>
        <div className="min-w-0 flex-1">
          <p className="line-clamp-1 text-sm font-medium text-ink-900">
            {title}
          </p>
          <p className="text-xs text-ink-500">Qty {quantity}</p>
        </div>
        <span className="text-sm font-semibold tabular-nums text-ink-900">
          {formatCurrency(price * quantity)}
        </span>
      </li>
    ))}
  </ul>
);

export default CheckoutItems;
