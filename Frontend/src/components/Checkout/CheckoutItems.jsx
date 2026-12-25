import React from "react";
import ProductThumbnail from "../Product/ProductThumbnail";
import OrderStatusBadge from "../Orders/OrderStatusBadge";
import { formatCurrency } from "../../utils/formatters";

/**
 * Compact list of items: image, title, quantity, line price.
 * showStatus adds each item's status (items of one order can ship separately).
 */
const CheckoutItems = ({ items, showStatus = false }) => (
  <ul className="divide-y divide-ink-100">
    {items.map(({ id, title, image, price, quantity, status }) => (
      <li key={id} className="flex items-center gap-3 py-3">
        <ProductThumbnail src={image} />
        <div className="min-w-0 flex-1">
          <p className="line-clamp-1 text-sm font-medium text-ink-900">
            {title}
          </p>
          <p className="text-xs text-ink-500">Qty {quantity}</p>
          {showStatus && status && (
            <div className="mt-1">
              <OrderStatusBadge status={status} />
            </div>
          )}
        </div>
        <span className="text-sm font-semibold tabular-nums text-ink-900">
          {formatCurrency(price * quantity)}
        </span>
      </li>
    ))}
  </ul>
);

export default CheckoutItems;
