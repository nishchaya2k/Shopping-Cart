import React from "react";
import { Link } from "react-router-dom";
import { FiStar } from "react-icons/fi";

import OrderStatusBadge from "../Orders/OrderStatusBadge";
import ProductThumbnail from "../Product/ProductThumbnail";
import Badge from "../ui/Badge";
import { formatCount, formatCurrency } from "../../utils/formatters";
import { formatOrderDate, shortOrderId } from "../../utils/orderStatus";
import { getStockState } from "../../utils/productHelpers";

/** A product in the chat: picture, name, price, rating. Opens the product. */
export const AssistantProductCard = ({ product, onOpen }) => {
  const stock = getStockState(product);
  return (
    <Link
      to={`/products/${product.id}`}
      onClick={onOpen}
      className="flex items-center gap-3 rounded-xl border border-ink-200 bg-white p-2.5 transition-colors hover:border-ink-300 hover:bg-ink-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/45"
    >
      <ProductThumbnail src={product.image} alt="" size="sm" />
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-[13px] font-medium leading-snug text-ink-900">
          {product.title}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-500">
          <span className="font-semibold text-ink-900">
            {formatCurrency(product.price)}
          </span>
          {product.compareAtPrice > product.price && (
            <span className="line-through">
              {formatCurrency(product.compareAtPrice)}
            </span>
          )}
          {product.rating?.rate > 0 && (
            <span className="inline-flex items-center gap-0.5">
              <FiStar className="h-3 w-3 fill-accent-400 text-accent-400" />
              {product.rating.rate.toFixed(1)}
            </span>
          )}
          {stock.tone !== "success" && stock.label && (
            <Badge tone={stock.tone} size="xs">
              {stock.label}
            </Badge>
          )}
        </div>
      </div>
    </Link>
  );
};

/** The buyer's cart as the assistant found it. */
export const AssistantCartCard = ({ cart, onOpen }) => {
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

/** One order with the status of each item. Opens the order page. */
export const AssistantOrderCard = ({ order, onOpen }) => (
  <Link
    to={`/orders/${order.id}`}
    onClick={onOpen}
    className="block rounded-xl border border-ink-200 bg-white p-3 transition-colors hover:border-ink-300 hover:bg-ink-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/45"
  >
    <div className="flex items-center justify-between gap-2">
      <div>
        <p className="text-xs font-semibold text-ink-900">
          Order {shortOrderId(order.id)}
        </p>
        <p className="text-2xs text-ink-500">
          {formatOrderDate(order.createdAt)} ·{" "}
          {formatCurrency(order.totals?.total)}
        </p>
      </div>
      <OrderStatusBadge status={order.status} />
    </div>
    <ul className="mt-2 space-y-1">
      {order.items.map((item, index) => (
        <li
          key={`${item.product}-${index}`}
          className="flex items-center justify-between gap-2 text-xs"
        >
          <span className="min-w-0 truncate text-ink-700">
            {item.quantity} x {item.title}
          </span>
          {item.status !== order.status && (
            <span className="shrink-0 text-2xs capitalize text-ink-500">
              {item.status}
            </span>
          )}
        </li>
      ))}
    </ul>
  </Link>
);
