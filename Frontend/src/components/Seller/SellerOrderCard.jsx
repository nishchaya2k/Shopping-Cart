import React from "react";
import { Link } from "react-router-dom";
import { FiChevronRight } from "react-icons/fi";

import OrderStatusBadge from "../Orders/OrderStatusBadge";
import ProductThumb from "../ui/ProductThumb";
import NextStatusButton from "./NextStatusButton";
import { formatCurrency } from "../../utils/format";
import { formatOrderDate, shortOrderId } from "../../utils/orderStatus";

const MAX_THUMBNAILS = 4;

/**
 * One order on the seller's orders list: only the seller's own items,
 * who it ships to, and a button to move it to the next status.
 */
const SellerOrderCard = ({ order, onUpdated }) => {
  const { itemCount, subtotal } = order.totals;
  const { fullName, city, country } = order.shippingAddress;

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-ink-200/80 bg-white p-5 shadow-card sm:flex-row sm:items-center">
      <Link
        to={`/seller/orders/${order.id}`}
        className="group flex min-w-0 flex-1 items-center gap-4"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-ink-900 group-hover:underline">
              Order {shortOrderId(order.id)}
            </span>
            <OrderStatusBadge status={order.status} />
          </div>
          <p className="mt-1 text-sm text-ink-500">
            {formatOrderDate(order.createdAt)} · {itemCount} item
            {itemCount === 1 ? "" : "s"} ·{" "}
            <span className="font-medium text-ink-900">
              {formatCurrency(subtotal)}
            </span>
          </p>
          <p className="mt-0.5 text-sm text-ink-500">
            To {fullName}, {city}, {country}
          </p>
          <div className="mt-3 flex gap-2">
            {order.items.slice(0, MAX_THUMBNAILS).map((item) => (
              <ProductThumb
                key={item.product}
                src={item.image}
                alt={item.title}
                size="sm"
              />
            ))}
            {order.items.length > MAX_THUMBNAILS && (
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-ink-50 text-xs text-ink-500">
                +{order.items.length - MAX_THUMBNAILS}
              </span>
            )}
          </div>
        </div>
        <FiChevronRight className="hidden h-5 w-5 shrink-0 text-ink-400 sm:block" />
      </Link>
      <div className="flex shrink-0 sm:w-44 sm:justify-end">
        <NextStatusButton
          orderId={order.id}
          nextStatus={order.nextStatus}
          onUpdated={onUpdated}
        />
      </div>
    </div>
  );
};

export default SellerOrderCard;
