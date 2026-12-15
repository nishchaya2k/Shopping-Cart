import React from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FiArrowLeft, FiPackage } from "react-icons/fi";

import Navbar from "../../components/Header/Navbar";
import EmptyState from "../../components/Body/EmptyState";
import Skeleton from "../../components/ui/Skeleton";
import SellerOrderCard from "../../components/Seller/SellerOrderCard";
import useRequireSeller from "../../hooks/useRequireSeller";
import useRequest from "../../hooks/useRequest";
import { getSellerOrders } from "../../utils/sellerApi";
import { cn } from "../../utils/cn";

// Tabs, kept in the URL (?status=placed) so a refresh keeps the tab
const TABS = [
  { status: "", label: "All" },
  { status: "placed", label: "To ship" },
  { status: "shipped", label: "Shipped" },
  { status: "delivered", label: "Delivered" },
];

const EMPTY_TEXT = {
  "": "When someone buys one of your products, the order shows up here.",
  placed: "Nothing waiting to ship.",
  shipped: "No orders on the way right now.",
  delivered: "No delivered orders yet.",
};

/** /seller/orders  orders with the seller's products, newest first */
const SellerOrders = () => {
  const { seller } = useRequireSeller();
  const [searchParams, setSearchParams] = useSearchParams();
  const status = TABS.some((tab) => tab.status === searchParams.get("status"))
    ? searchParams.get("status")
    : "";

  const orders = useRequest(seller ? () => getSellerOrders(status) : null, [
    seller,
    status,
  ]);

  return (
    <>
      <Navbar />
      <main className="container-page max-w-3xl py-8 lg:py-12">
        <Link
          to="/seller"
          className="mb-4 inline-flex items-center gap-1.5 text-sm text-ink-600 hover:text-ink-900"
        >
          <FiArrowLeft className="h-4 w-4" />
          Seller dashboard
        </Link>
        <h1 className="mb-6 text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">
          Orders
        </h1>

        <nav
          aria-label="Filter orders"
          className="mb-6 flex gap-1 overflow-x-auto border-b border-ink-200"
        >
          {TABS.map((tab) => (
            <button
              key={tab.label}
              type="button"
              onClick={() =>
                setSearchParams(tab.status ? { status: tab.status } : {})
              }
              aria-current={status === tab.status ? "page" : undefined}
              className={cn(
                "-mb-px whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium transition-colors",
                status === tab.status
                  ? "border-brand-600 text-ink-900"
                  : "border-transparent text-ink-500 hover:text-ink-800",
              )}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        {orders.loading ? (
          <div className="flex flex-col gap-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-36 w-full" rounded="rounded-2xl" />
            ))}
          </div>
        ) : orders.error ? (
          <EmptyState
            title="Couldn't load your orders"
            description={orders.error}
          />
        ) : orders.data.length === 0 ? (
          <EmptyState
            title="No orders here"
            description={EMPTY_TEXT[status]}
            icon={<FiPackage className="h-5 w-5" />}
          />
        ) : (
          <div className="flex flex-col gap-4">
            {orders.data.map((order) => (
              <SellerOrderCard
                key={order.id}
                order={order}
                onUpdated={orders.reload}
              />
            ))}
          </div>
        )}
      </main>
    </>
  );
};

export default SellerOrders;
