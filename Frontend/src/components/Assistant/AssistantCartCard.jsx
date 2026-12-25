import React from "react";
import { Link } from "react-router-dom";

import ProductThumbnail from "../Product/ProductThumbnail";
import { formatCount, formatCurrency } from "../../utils/formatters";

/** The buyer's cart as the assistant found it. */
const AssistantCartCard = ({ cart, onOpen }) => {
  const { items, totals } = cart;
  if (!items.length) {
    return (
      <div className="rounded-xl border border-ink-200 bg-white p-3 text-xs text-ink-500">
        Your cart is empty.
      </div>
    );
  }
  return (
    <div className="rounded-xl border border-ink-200 bg-white p-3">
      <ul className="space-y-2">
        {items.map(({ product, quantity, lineTotal }) => (
          <li key={product.id} className="flex items-center gap-2.5">
            <ProductThumbnail src={product.image} alt="" size="sm" />
            <span className="min-w-0 flex-1 truncate text-xs text-ink-800">
              {product.title}
            </span>
            <span className="shrink-0 text-xs text-ink-500">x{quantity}</span>
            <span className="w-16 shrink-0 text-right text-xs font-medium text-ink-900">
              {formatCurrency(lineTotal)}
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex items-center justify-between border-t border-ink-100 pt-2.5">
        <span className="text-xs text-ink-600">
          Total ({formatCount(totals.itemCount, "item")})
        </span>
        <span className="text-sm font-semibold text-ink-900">
          {formatCurrency(totals.total)}
        </span>
      </div>
      <Link
        to="/cart"
        onClick={onOpen}
        className="mt-2 inline-block text-xs font-medium text-brand-700 hover:underline"
      >
        Go to cart
      </Link>
    </div>
  );
};

export default AssistantCartCard;
