import React from "react";
import { Link } from "react-router-dom";
import { FiChevronRight } from "react-icons/fi";

import OrderStatusBadge from "./OrderStatusBadge";
import OrderThumbnails from "./OrderThumbnails";
import Card from "../ui/Card";
import { formatCount, formatCurrency } from "../../utils/formatters";
import { formatOrderDate, shortOrderId } from "../../utils/orderStatus";

/** One row on the My Orders page. Links to the order details. */
const OrderCard = ({ order }) => (
  <Card
    as={Link}
    to={`/orders/${order.id}`}
    className="flex items-center gap-4 p-5 transition-shadow hover:shadow-card-hover"
  >
    <div className="min-w-0 flex-1">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-semibold text-ink-900">
          Order {shortOrderId(order.id)}
        </span>
        <OrderStatusBadge status={order.status} />
      </div>
      <p className="mt-1 text-sm text-ink-500">
        {formatOrderDate(order.createdAt)} ·{" "}
        {formatCount(order.totals.itemCount, "item")} ·{" "}
        <span className="font-medium text-ink-900">
          {formatCurrency(order.totals.total)}
        </span>
      </p>
      <OrderThumbnails items={order.items} />
    </div>
    <FiChevronRight className="h-5 w-5 shrink-0 text-ink-400" />
  </Card>
);

export default OrderCard;
