import React from "react";
import { Link } from "react-router-dom";

import OrderStatusBadge from "../Orders/OrderStatusBadge";
import { formatCurrency } from "../../utils/formatters";
import { formatOrderDate, shortOrderId } from "../../utils/orderStatus";

/** One order with the status of each item. Opens the order page. */
const AssistantOrderCard = ({ order, onOpen }) => (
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

export default AssistantOrderCard;
