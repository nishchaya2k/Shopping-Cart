import React from "react";
import { useSearchParams } from "react-router-dom";
import { FiPackage } from "react-icons/fi";

import PageLayout from "../../components/Layout/PageLayout";
import OrderStatusTabs from "../../components/Seller/OrderStatusTabs";
import SellerOrderCard from "../../components/Seller/SellerOrderCard";
import AsyncContent from "../../components/ui/AsyncContent";
import BackLink from "../../components/ui/BackLink";
import EmptyState from "../../components/ui/EmptyState";
import PageTitle from "../../components/ui/PageTitle";
import SkeletonList from "../../components/ui/SkeletonList";
import useRequest from "../../hooks/useRequest";
import useRequireSeller from "../../hooks/useRequireSeller";
import { getSellerOrders } from "../../services/sellerApi";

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
const SellerOrders = () => {
  const { seller } = useRequireSeller();

  // The tab is kept in the URL (?status=placed) so a refresh keeps it
  const [searchParams, setSearchParams] = useSearchParams();
  const tab =
    TABS.find(({ status }) => status === searchParams.get("status")) ?? TABS[0];
  const selectTab = (status) => setSearchParams(status ? { status } : {});

  const request = useRequest(
    seller ? () => getSellerOrders(tab.status) : null,
    [seller, tab.status],
  );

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

export default SellerOrders;
