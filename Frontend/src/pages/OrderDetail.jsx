import React from "react";
import { Link, useParams } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";

import Navbar from "../components/Header/Navbar";
import CheckoutItems from "../components/Checkout/CheckoutItems";
import OrderSummary from "../components/Checkout/OrderSummary";
import OrderStatusBadge from "../components/Orders/OrderStatusBadge";
import EmptyState from "../components/Body/EmptyState";
import Skeleton from "../components/ui/Skeleton";
import useRequireAuth from "../hooks/useRequireAuth";
import useRequest from "../hooks/useRequest";
import { getOrder } from "../utils/orderApi";
import { formatOrderDate, shortOrderId } from "../utils/orderStatus";

const AddressBlock = ({ address }) => (
  <address className="text-sm not-italic leading-relaxed text-ink-700">
    {address.fullName}
    <br />
    {address.line1}
    <br />
    {address.city} {address.postalCode}
    <br />
    {address.country}
    {address.phone && (
      <>
        <br />
        {address.phone}
      </>
    )}
  </address>
);

const OrderDetail = () => {
  const { orderId } = useParams();
  const { user } = useRequireAuth();
  const {
    data: order,
    loading,
    error,
  } = useRequest(user ? () => getOrder(orderId) : null, [user, orderId]);

  return (
    <>
      <Navbar />
      <main className="container-page py-8 lg:py-12">
        <Link
          to="/orders"
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-ink-600 hover:text-ink-900"
        >
          <FiArrowLeft className="h-4 w-4" />
          My orders
        </Link>

        {loading ? (
          <Skeleton className="h-64 w-full" rounded="rounded-2xl" />
        ) : error ? (
          <EmptyState title="Order not found" description={error} />
        ) : (
          <>
            <header className="mb-8 flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">
                Order {shortOrderId(order.id)}
              </h1>
              <OrderStatusBadge status={order.status} />
              <p className="w-full text-sm text-ink-500">
                Placed on {formatOrderDate(order.createdAt)} · Pay on delivery
              </p>
            </header>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
              <div className="flex flex-col gap-6 lg:col-span-2">
                <section className="rounded-2xl border border-ink-200/80 bg-white p-6 shadow-card">
                  <h2 className="text-base font-semibold text-ink-900">
                    Items
                  </h2>
                  <CheckoutItems
                    items={order.items.map((item) => ({
                      ...item,
                      id: item.product,
                    }))}
                  />
                </section>
                <section className="rounded-2xl border border-ink-200/80 bg-white p-6 shadow-card">
                  <h2 className="mb-2 text-base font-semibold text-ink-900">
                    Shipping to
                  </h2>
                  <AddressBlock address={order.shippingAddress} />
                </section>
              </div>
              <OrderSummary totals={order.totals} title="Payment summary" />
            </div>
          </>
        )}
      </main>
    </>
  );
};

export default OrderDetail;
