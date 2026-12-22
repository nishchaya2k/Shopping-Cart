import React from "react";
import StatTile from "./StatTile";
import AsyncContent from "../ui/AsyncContent";
import Skeleton from "../ui/Skeleton";
import { formatCurrency } from "../../utils/format";

/** Products, orders, orders to ship and sales, as four tiles. */
const ShopStats = ({ request }) => (
  <AsyncContent
    request={request}
    skeleton={<Skeleton className="h-28 w-full" rounded="rounded-2xl" />}
    errorTitle="Couldn't load your shop"
  >
    {({ products, orders, toShip, sales }) => (
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="Products" value={products} />
        <StatTile label="Orders" value={orders} to="/seller/orders" />
        <StatTile
          label="To ship"
          value={toShip}
          to="/seller/orders?status=placed"
        />
        <StatTile label="Sales" value={formatCurrency(sales)} />
      </div>
    )}
  </AsyncContent>
);

export default ShopStats;
