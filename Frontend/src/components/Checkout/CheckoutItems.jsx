import React from "react";
import ProductThumb from "../ui/ProductThumb";
import { formatCurrency } from "../../utils/format";

/** Compact list of items: image, title, quantity, line price. */
const CheckoutItems = ({ items }) => (
  <ul className="divide-y divide-ink-100">
    {items.map(({ id, title, image, price, quantity }) => (
      <li key={id} className="flex items-center gap-3 py-3">
        <ProductThumb src={image} />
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
