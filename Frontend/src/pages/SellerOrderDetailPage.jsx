import React from "react";
import { useParams } from "react-router-dom";

import PageLayout from "../components/Layout/PageLayout";
import OrderHeader from "../components/Orders/OrderHeader";
import OrderStatusBadge from "../components/Orders/OrderStatusBadge";
import ShippingAddress from "../components/Orders/ShippingAddress";
import ProductThumbnail from "../components/Product/ProductThumbnail";
import UpdateStatusButton from "../components/Seller/UpdateStatusButton";
import AsyncContent from "../components/ui/AsyncContent";
import BackLink from "../components/ui/BackLink";
import Card from "../components/ui/Card";
import Skeleton from "../components/ui/Skeleton";
import useFetch from "../hooks/useFetch";
import useRequireSeller from "../hooks/useRequireSeller";
import { getSellerOrder } from "../services/sellerApi";
import { formatCount, formatCurrency } from "../utils/formatters";
import { formatOrderDate } from "../utils/orderStatus";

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
        <UpdateStatusButton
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
          <ShippingAddress address={order.shippingAddress} />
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
const SellerOrderDetailPage = () => {
  const { orderId } = useParams();
  const { seller } = useRequireSeller();
  const request = useFetch(seller ? () => getSellerOrder(orderId) : null, [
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

export default SellerOrderDetailPage;
