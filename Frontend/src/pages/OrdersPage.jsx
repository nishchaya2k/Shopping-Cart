import React from "react";
import { Link } from "react-router-dom";
import { FiPackage } from "react-icons/fi";

import PageLayout from "../components/Layout/PageLayout";
import OrderCard from "../components/Orders/OrderCard";
import AsyncContent from "../components/ui/AsyncContent";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import PageTitle from "../components/ui/PageTitle";
import SkeletonList from "../components/ui/SkeletonList";
import useRequest from "../hooks/useRequest";
import useRequireAuth from "../hooks/useRequireAuth";
import { getMyOrders } from "../services/orderApi";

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
  const request = useRequest(user ? getMyOrders : null, [user]);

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
