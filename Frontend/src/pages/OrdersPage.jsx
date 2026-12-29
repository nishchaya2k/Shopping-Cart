import React from "react";
import { Link } from "react-router-dom";
import { FiChevronRight, FiPackage } from "react-icons/fi";

import PageLayout from "../components/Layout/PageLayout";
import OrderStatusBadge from "../components/Orders/OrderStatusBadge";
import OrderThumbnails from "../components/Orders/OrderThumbnails";
import AsyncContent from "../components/ui/AsyncContent";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import EmptyState from "../components/ui/EmptyState";
import PageTitle from "../components/ui/PageTitle";
import SkeletonList from "../components/ui/SkeletonList";
import useFetch from "../hooks/useFetch";
import useRequireAuth from "../hooks/useRequireAuth";
import { getMyOrders } from "../services/orderApi";
import { formatCount, formatCurrency } from "../utils/formatters";
import { formatOrderDate, shortOrderId } from "../utils/orderStatus";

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

const NoOrders = () => (
  <EmptyState
    title="No orders yet"
    description="When you place an order, it will show up here."
    icon={<FiPackage className="h-5 w-5" />}
  >
    <Link to="/">
      <Button variant="brand">Start shopping</Button>
    </Link>
  </EmptyState>
);

/** /orders  the signed-in user's orders, newest first */
const OrdersPage = () => {
  const { user } = useRequireAuth();
  const request = useFetch(user ? getMyOrders : null, [user]);

  return (
    <PageLayout className="max-w-3xl">
      <PageTitle className="mb-8">My orders</PageTitle>

      <AsyncContent
        request={request}
        skeleton={<SkeletonList />}
        errorTitle="Couldn't load your orders"
      >
        {(orders) =>
          orders.length === 0 ? (
            <NoOrders />
          ) : (
            <div className="flex flex-col gap-4">
              {orders.map((order) => (
                <OrderCard key={order.id} order={order} />
              ))}
            </div>
          )
        }
      </AsyncContent>
    </PageLayout>
  );
};

export default OrdersPage;
