import React from "react";
import { Link } from "react-router-dom";
import { FiChevronRight } from "react-icons/fi";

import OrderStatusBadge from "./OrderStatusBadge";
import { formatCurrency } from "../../utils/format";
import { formatOrderDate, shortOrderId } from "../../utils/orderStatus";

const MAX_THUMBNAILS = 4;

/** One row on the My Orders page. Links to the order details. */
const OrderCard = ({ order }) => (
  <Link
    to={`/orders/${order.id}`}
    className="flex items-center gap-4 rounded-2xl border border-ink-200/80 bg-white p-5 shadow-card transition-shadow hover:shadow-card-hover"
  >
    <div className="min-w-0 flex-1">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-semibold text-ink-900">
          Order {shortOrderId(order.id)}
        </span>
        <OrderStatusBadge status={order.status} />
      </div>
      <p className="mt-1 text-sm text-ink-500">
        {formatOrderDate(order.createdAt)} · {order.totals.itemCount} item
        {order.totals.itemCount === 1 ? "" : "s"} ·{" "}
        <span className="font-medium text-ink-900">
          {formatCurrency(order.totals.total)}
        </span>
      </p>
      <div className="mt-3 flex gap-2">
        {order.items.slice(0, MAX_THUMBNAILS).map((item) => (
          <span
            key={item.product}
            className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-ink-50"
          >
            <img
              src={item.image}
              alt={item.title}
              className="h-[75%] w-[75%] object-contain mix-blend-multiply"
            />
          </span>
        ))}
        {order.items.length > MAX_THUMBNAILS && (
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-ink-50 text-xs text-ink-500">
            +{order.items.length - MAX_THUMBNAILS}
          </span>
        )}
      </div>
    </div>
    <FiChevronRight className="h-5 w-5 shrink-0 text-ink-400" />
  </Link>
);

export default OrderCard;
