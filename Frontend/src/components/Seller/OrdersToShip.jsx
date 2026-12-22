import React from "react";
import { Link } from "react-router-dom";

import DashboardSection from "./DashboardSection";
import SellerOrderCard from "./SellerOrderCard";
import AsyncContent from "../ui/AsyncContent";
import Skeleton from "../ui/Skeleton";

// The rest are on /seller/orders
const MAX_SHOWN = 3;

const OrdersLink = ({ to, children }) => (
  <Link
    to={to}
    className="text-sm font-medium text-brand-700 hover:text-brand-800 hover:underline"
  >
    {children}
  </Link>
);

/** Dashboard section: the newest orders that still have items to ship. */
const OrdersToShip = ({ request, onUpdated }) => (
  <DashboardSection
    id="to-ship"
    title="Orders to ship"
    action={<OrdersLink to="/seller/orders">All orders</OrdersLink>}
  >
    <AsyncContent
      request={request}
      skeleton={<Skeleton className="h-36 w-full" rounded="rounded-2xl" />}
      errorTitle="Couldn't load your orders"
    >
      {(orders) =>
        orders.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-ink-200 bg-white px-5 py-6 text-sm text-ink-500">
            Nothing waiting to ship. New orders for your products show up here.
          </p>
        ) : (
          <div className="flex flex-col gap-4">
            {orders.slice(0, MAX_SHOWN).map((order) => (
              <SellerOrderCard
                key={order.id}
                order={order}
                onUpdated={onUpdated}
              />
            ))}
            {orders.length > MAX_SHOWN && (
              <OrdersLink to="/seller/orders?status=placed">
                See all {orders.length} orders to ship
              </OrdersLink>
            )}
          </div>
        )
      }
    </AsyncContent>
  </DashboardSection>
);

export default OrdersToShip;
