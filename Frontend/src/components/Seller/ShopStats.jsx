import React from "react";
import StatCard from "./StatCard";
import AsyncContent from "../ui/AsyncContent";
import Skeleton from "../ui/Skeleton";
import { formatCurrency } from "../../utils/formatters";

/** Products, orders, orders to ship and sales, as four tiles. */
const ShopStats = ({ request }) => (
  <AsyncContent
    request={request}
    skeleton={<Skeleton className="h-28 w-full" rounded="rounded-2xl" />}
    errorTitle="Couldn't load your shop"
  >
    {({ products, orders, toShip, sales }) => (
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Products" value={products} />
        <StatCard label="Orders" value={orders} to="/seller/orders" />
        <StatCard
          label="To ship"
          value={toShip}
          to="/seller/orders?status=placed"
        />
        <StatCard label="Sales" value={formatCurrency(sales)} />
      </div>
    )}
  </AsyncContent>
);

export default ShopStats;
