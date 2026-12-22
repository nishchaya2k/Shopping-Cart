import React from "react";
import OrderStatusBadge from "./OrderStatusBadge";
import PageTitle from "../ui/PageTitle";
import { formatOrderDate, shortOrderId } from "../../utils/orderStatus";

/** Heading of an order's page: number, status, date. `children` go on the right. */
const OrderHeader = ({ order, children }) => (
  <header className="mb-8 flex flex-wrap items-center gap-3">
    <PageTitle>Order {shortOrderId(order.id)}</PageTitle>
    <OrderStatusBadge status={order.status} />
    {children && <div className="ml-auto">{children}</div>}
    <p className="w-full text-sm text-ink-500">
      Placed on {formatOrderDate(order.createdAt)} · Pay on delivery
    </p>
  </header>
);

export default OrderHeader;
