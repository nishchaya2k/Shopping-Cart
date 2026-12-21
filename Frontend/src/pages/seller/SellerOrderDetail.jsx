import React from "react";
import { Link, useParams } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";

import Navbar from "../../components/Header/Navbar";
import EmptyState from "../../components/Body/EmptyState";
import Skeleton from "../../components/ui/Skeleton";
import ProductThumb from "../../components/ui/ProductThumb";
import OrderStatusBadge from "../../components/Orders/OrderStatusBadge";
import AddressBlock from "../../components/Orders/AddressBlock";
import NextStatusButton from "../../components/Seller/NextStatusButton";
import useRequireSeller from "../../hooks/useRequireSeller";
import useRequest from "../../hooks/useRequest";
import { getSellerOrder } from "../../utils/sellerApi";
import { formatCurrency } from "../../utils/format";
import { formatOrderDate, shortOrderId } from "../../utils/orderStatus";

// "Shipped Dec 15, 2026" under an item, when there is a date to show
const itemDateText = (item) => {
  if (item.deliveredAt) return `Delivered ${formatOrderDate(item.deliveredAt)}`;
  if (item.shippedAt) return `Shipped ${formatOrderDate(item.shippedAt)}`;
  return null;
};

/**
 * /seller/orders/:orderId  one order, showing only the seller's items.
 * Each item can be moved along on its own, or all at once from the header.
 */
const SellerOrderDetail = () => {
  const { orderId } = useParams();
  const { seller } = useRequireSeller();
  const {
    data: order,
    loading,
    error,
    reload,
  } = useRequest(seller ? () => getSellerOrder(orderId) : null, [
    seller,
    orderId,
  ]);

  return (
    <>
      <Navbar />
      <main className="container-page py-8 lg:py-12">
        <Link
          to="/seller/orders"
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-ink-600 hover:text-ink-900"
        >
          <FiArrowLeft className="h-4 w-4" />
          Orders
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
              {order.items.length > 1 && (
                <div className="ml-auto">
                  <NextStatusButton
                    orderId={order.id}
                    nextStatus={order.nextStatus}
                    onUpdated={reload}
                    size="md"
                  />
                </div>
              )}
              <p className="w-full text-sm text-ink-500">
                Placed on {formatOrderDate(order.createdAt)} · Pay on delivery
              </p>
            </header>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
              <section className="rounded-2xl border border-ink-200/80 bg-white p-6 shadow-card lg:col-span-2">
                <h2 className="text-base font-semibold text-ink-900">
                  Your items
                </h2>
                <ul className="divide-y divide-ink-100">
                  {order.items.map((item) => (
                    <li
                      key={item.product}
                      className="flex flex-wrap items-center gap-3 py-4"
                    >
                      <ProductThumb src={item.image} alt={item.title} />
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-1 text-sm font-medium text-ink-900">
                          {item.title}
                        </p>
                        <p className="text-xs text-ink-500">
                          Qty {item.quantity} ·{" "}
                          {formatCurrency(item.price * item.quantity)}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                          <OrderStatusBadge status={item.status} />
                          {itemDateText(item) && (
                            <span className="text-xs text-ink-500">
                              {itemDateText(item)}
                            </span>
                          )}
                        </div>
                      </div>
                      <NextStatusButton
                        orderId={order.id}
                        productId={item.product}
                        nextStatus={item.nextStatus}
                        onUpdated={reload}
                        variant="secondary"
                      />
                    </li>
                  ))}
                </ul>
              </section>

              <div className="flex flex-col gap-6">
                <section className="rounded-2xl border border-ink-200/80 bg-white p-6 shadow-card">
                  <h2 className="mb-2 text-base font-semibold text-ink-900">
                    Ship to
                  </h2>
                  <AddressBlock address={order.shippingAddress} />
                </section>
                <section className="rounded-2xl border border-ink-200/80 bg-white p-6 shadow-card">
                  <h2 className="mb-3 text-base font-semibold text-ink-900">
                    Your share
                  </h2>
                  <dl className="flex justify-between text-sm">
                    <dt className="text-ink-600">
                      {order.totals.itemCount} item
                      {order.totals.itemCount === 1 ? "" : "s"}
                    </dt>
                    <dd className="font-semibold tabular-nums text-ink-900">
                      {formatCurrency(order.totals.subtotal)}
                    </dd>
                  </dl>
                  <p className="mt-2 text-xs text-ink-500">
                    The buyer pays on delivery. Other sellers' items in this
                    order aren't shown.
                  </p>
                </section>
              </div>
            </div>
          </>
        )}
      </main>
    </>
  );
};

export default SellerOrderDetail;
