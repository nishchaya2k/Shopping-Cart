import React from "react";
import { Link } from "react-router-dom";
import { FiChevronRight } from "react-icons/fi";

import OrderStatusBadge from "../Orders/OrderStatusBadge";
import OrderThumbnails from "../Orders/OrderThumbnails";
import Card from "../ui/Card";
import UpdateStatusButton from "./UpdateStatusButton";
import { formatCount, formatCurrency } from "../../utils/formatters";
import { formatOrderDate, shortOrderId } from "../../utils/orderStatus";

/**
 * One order on the seller's orders list: only the seller's own items,
 * who it ships to, and a button to move it to the next status.
 */
const SellerOrderCard = ({ order, onUpdated }) => {
  const { itemCount, subtotal } = order.totals;
  const { fullName, city, country } = order.shippingAddress;

  return (
    <Card className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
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
            {formatOrderDate(order.createdAt)} ·{" "}
            {formatCount(itemCount, "item")} ·{" "}
            <span className="font-medium text-ink-900">
              {formatCurrency(subtotal)}
            </span>
          </p>
          <p className="mt-0.5 text-sm text-ink-500">
            To {fullName}, {city}, {country}
          </p>
          <OrderThumbnails items={order.items} />
        </div>
        <FiChevronRight className="hidden h-5 w-5 shrink-0 text-ink-400 sm:block" />
      </Link>
      <div className="flex shrink-0 sm:w-44 sm:justify-end">
        <UpdateStatusButton
          orderId={order.id}
          nextStatus={order.nextStatus}
          onUpdated={onUpdated}
        />
      </div>
    </Card>
  );
};

export default SellerOrderCard;
