import React from "react";
import UpdateStatusButton from "./UpdateStatusButton";
import OrderStatusBadge from "../Orders/OrderStatusBadge";
import ProductThumbnail from "../Product/ProductThumbnail";
import { formatCurrency } from "../../utils/formatters";
import { formatOrderDate } from "../../utils/orderStatus";

// "Shipped Dec 15, 2026" under an item, when there is a date to show
const itemDateText = (item) => {
  if (item.deliveredAt) return `Delivered ${formatOrderDate(item.deliveredAt)}`;
  if (item.shippedAt) return `Shipped ${formatOrderDate(item.shippedAt)}`;
  return null;
};

/** One item in a seller's order, with a button to move it along. */
const SellerOrderItem = ({ orderId, item, onUpdated }) => {
  const dateText = itemDateText(item);
  return (
    <li className="flex flex-wrap items-center gap-3 py-4">
      <ProductThumbnail src={item.image} alt={item.title} />
      <div className="min-w-0 flex-1">
        <p className="line-clamp-1 text-sm font-medium text-ink-900">
          {item.title}
        </p>
        <p className="text-xs text-ink-500">
          Qty {item.quantity} · {formatCurrency(item.price * item.quantity)}
        </p>
        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          <OrderStatusBadge status={item.status} />
          {dateText && <span className="text-xs text-ink-500">{dateText}</span>}
        </div>
      </div>
      <UpdateStatusButton
        orderId={orderId}
        productId={item.product}
        nextStatus={item.nextStatus}
        onUpdated={onUpdated}
        variant="secondary"
      />
    </li>
  );
};

export default SellerOrderItem;
