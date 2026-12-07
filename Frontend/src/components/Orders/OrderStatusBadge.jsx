import React from "react";
import Badge from "../ui/Badge";
import { ORDER_STATUS } from "../../utils/orderStatus";

const OrderStatusBadge = ({ status }) => {
  const { label, tone } = ORDER_STATUS[status] ?? ORDER_STATUS.placed;
  return <Badge tone={tone}>{label}</Badge>;
};

export default OrderStatusBadge;
