import React from "react";
import { useParams } from "react-router-dom";

import CheckoutItems from "../components/Checkout/CheckoutItems";
import OrderSummary from "../components/Checkout/OrderSummary";
import PageLayout from "../components/Layout/PageLayout";
import ShippingAddress from "../components/Orders/ShippingAddress";
import OrderHeader from "../components/Orders/OrderHeader";
import AsyncContent from "../components/ui/AsyncContent";
import BackLink from "../components/ui/BackLink";
import Card from "../components/ui/Card";
import Skeleton from "../components/ui/Skeleton";
import useRequest from "../hooks/useRequest";
import useRequireAuth from "../hooks/useRequireAuth";
import { getOrder } from "../services/orderApi";

const OrderContent = ({ order }) => (
  <>
    <OrderHeader order={order} />

    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
      <div className="flex flex-col gap-6 lg:col-span-2">
        <Card as="section" className="p-6">
          <h2 className="text-base font-semibold text-ink-900">Items</h2>
          <CheckoutItems
            items={order.items.map((item) => ({ ...item, id: item.product }))}
            showStatus={order.items.some(
              (item) => item.status !== order.status,
            )}
          />
        </Card>
        <Card as="section" className="p-6">
          <h2 className="mb-2 text-base font-semibold text-ink-900">
            Shipping to
          </h2>
          <ShippingAddress address={order.shippingAddress} />
        </Card>
      </div>
      <OrderSummary totals={order.totals} title="Payment summary" />
    </div>
  </>
);

/** /orders/:orderId  one of the signed-in user's orders */
const OrderDetailPage = () => {
  const { orderId } = useParams();
  const { user } = useRequireAuth();
  const request = useRequest(user ? () => getOrder(orderId) : null, [
    user,
    orderId,
  ]);

  return (
    <PageLayout>
      <BackLink to="/orders" className="mb-6">
        My orders
      </BackLink>
      <AsyncContent
        request={request}
        skeleton={<Skeleton className="h-64 w-full" rounded="rounded-2xl" />}
        errorTitle="Order not found"
      >
        {(order) => <OrderContent order={order} />}
      </AsyncContent>
    </PageLayout>
  );
};

export default OrderDetailPage;
