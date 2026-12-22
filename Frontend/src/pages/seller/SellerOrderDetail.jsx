import React from "react";
import { useParams } from "react-router-dom";

import PageLayout from "../../components/Layout/PageLayout";
import AddressBlock from "../../components/Orders/AddressBlock";
import OrderHeader from "../../components/Orders/OrderHeader";
import NextStatusButton from "../../components/Seller/NextStatusButton";
import SellerOrderItem from "../../components/Seller/SellerOrderItem";
import AsyncContent from "../../components/ui/AsyncContent";
import BackLink from "../../components/ui/BackLink";
import Card from "../../components/ui/Card";
import Skeleton from "../../components/ui/Skeleton";
import useRequest from "../../hooks/useRequest";
import useRequireSeller from "../../hooks/useRequireSeller";
import { getSellerOrder } from "../../services/sellerApi";
import { formatCount, formatCurrency } from "../../utils/format";

const SellerShare = ({ totals }) => (
  <Card as="section" className="p-6">
    <h2 className="mb-3 text-base font-semibold text-ink-900">Your share</h2>
    <dl className="flex justify-between text-sm">
      <dt className="text-ink-600">{formatCount(totals.itemCount, "item")}</dt>
      <dd className="font-semibold tabular-nums text-ink-900">
        {formatCurrency(totals.subtotal)}
      </dd>
    </dl>
    <p className="mt-2 text-xs text-ink-500">
      The buyer pays on delivery. Other sellers' items in this order aren't
      shown.
    </p>
  </Card>
);

const OrderContent = ({ order, onUpdated }) => (
  <>
    <OrderHeader order={order}>
      {order.items.length > 1 && (
        <NextStatusButton
          orderId={order.id}
          nextStatus={order.nextStatus}
          onUpdated={onUpdated}
          size="md"
        />
      )}
    </OrderHeader>

    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
      <Card as="section" className="p-6 lg:col-span-2">
        <h2 className="text-base font-semibold text-ink-900">Your items</h2>
        <ul className="divide-y divide-ink-100">
          {order.items.map((item) => (
            <SellerOrderItem
              key={item.product}
              orderId={order.id}
              item={item}
              onUpdated={onUpdated}
            />
          ))}
        </ul>
      </Card>

      <div className="flex flex-col gap-6">
        <Card as="section" className="p-6">
          <h2 className="mb-2 text-base font-semibold text-ink-900">Ship to</h2>
          <AddressBlock address={order.shippingAddress} />
        </Card>
        <SellerShare totals={order.totals} />
      </div>
    </div>
  </>
);

/**
 * /seller/orders/:orderId  one order, showing only the seller's items.
 * Each item can be moved along on its own, or all at once from the header.
 */
const SellerOrderDetail = () => {
  const { orderId } = useParams();
  const { seller } = useRequireSeller();
  const request = useRequest(seller ? () => getSellerOrder(orderId) : null, [
    seller,
    orderId,
  ]);

  return (
    <PageLayout>
      <BackLink to="/seller/orders" className="mb-6">
        Orders
      </BackLink>
      <AsyncContent
        request={request}
        skeleton={<Skeleton className="h-64 w-full" rounded="rounded-2xl" />}
        errorTitle="Order not found"
      >
        {(order) => <OrderContent order={order} onUpdated={request.reload} />}
      </AsyncContent>
    </PageLayout>
  );
};

export default SellerOrderDetail;
