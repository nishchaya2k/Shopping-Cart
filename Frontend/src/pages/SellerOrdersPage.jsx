import React from "react";
import { useSearchParams } from "react-router-dom";
import { FiPackage } from "react-icons/fi";

import PageLayout from "../components/Layout/PageLayout";
import SellerOrderCard from "../components/Seller/SellerOrderCard";
import AsyncContent from "../components/ui/AsyncContent";
import BackLink from "../components/ui/BackLink";
import EmptyState from "../components/ui/EmptyState";
import PageTitle from "../components/ui/PageTitle";
import SkeletonList from "../components/ui/SkeletonList";
import useFetch from "../hooks/useFetch";
import useRequireSeller from "../hooks/useRequireSeller";
import { getSellerOrders } from "../services/sellerApi";
import { joinClassNames } from "../utils/joinClassNames";

/** Tabs over the seller's orders. tabs: [{ status, label }] */
const OrderStatusTabs = ({ tabs, current, onSelect }) => (
  <nav
    aria-label="Filter orders"
    className="mb-6 flex gap-1 overflow-x-auto border-b border-ink-200"
  >
    {tabs.map(({ status, label }) => (
      <button
        key={label}
        type="button"
        onClick={() => onSelect(status)}
        aria-current={status === current ? "page" : undefined}
        className={joinClassNames(
          "-mb-px whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium transition-colors",
          status === current
            ? "border-brand-600 text-ink-900"
            : "border-transparent text-ink-500 hover:text-ink-800",
        )}
      >
        {label}
      </button>
    ))}
  </nav>
);

const TABS = [
  {
    status: "",
    label: "All",
    emptyText:
      "When someone buys one of your products, the order shows up here.",
  },
  { status: "placed", label: "To ship", emptyText: "Nothing waiting to ship." },
  {
    status: "shipped",
    label: "Shipped",
    emptyText: "No orders on the way right now.",
  },
  {
    status: "delivered",
    label: "Delivered",
    emptyText: "No delivered orders yet.",
  },
];

/** /seller/orders  orders with the seller's products, newest first */
const SellerOrdersPage = () => {
  const { seller } = useRequireSeller();

  // The tab is kept in the URL (?status=placed) so a refresh keeps it
  const [searchParams, setSearchParams] = useSearchParams();
  const tab =
    TABS.find(({ status }) => status === searchParams.get("status")) ?? TABS[0];
  const selectTab = (status) => setSearchParams(status ? { status } : {});

  const request = useFetch(seller ? () => getSellerOrders(tab.status) : null, [
    seller,
    tab.status,
  ]);

  return (
    <PageLayout className="max-w-3xl">
      <BackLink to="/seller">Seller dashboard</BackLink>
      <PageTitle className="mb-6">Orders</PageTitle>
      <OrderStatusTabs tabs={TABS} current={tab.status} onSelect={selectTab} />

      <AsyncContent
        request={request}
        skeleton={<SkeletonList itemClassName="h-36" />}
        errorTitle="Couldn't load your orders"
      >
        {(orders) =>
          orders.length === 0 ? (
            <EmptyState
              title="No orders here"
              description={tab.emptyText}
              icon={<FiPackage className="h-5 w-5" />}
            />
          ) : (
            <div className="flex flex-col gap-4">
              {orders.map((order) => (
                <SellerOrderCard
                  key={order.id}
                  order={order}
                  onUpdated={request.reload}
                />
              ))}
            </div>
          )
        }
      </AsyncContent>
    </PageLayout>
  );
};

export default SellerOrdersPage;
