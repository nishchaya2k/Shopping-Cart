import React from "react";
import { Link } from "react-router-dom";
import { toast } from "react-hot-toast";

import PageLayout from "../components/Layout/PageLayout";
import OrdersToShip from "../components/Seller/OrdersToShip";
import SellerProducts from "../components/Seller/SellerProducts";
import AsyncContent from "../components/ui/AsyncContent";
import Card from "../components/ui/Card";
import PageTitle from "../components/ui/PageTitle";
import Skeleton from "../components/ui/Skeleton";
import useFetch from "../hooks/useFetch";
import useRequireSeller from "../hooks/useRequireSeller";
import {
  deleteProduct,
  getMyProducts,
  getSellerDashboard,
  getSellerOrders,
} from "../services/sellerApi";
import { formatCurrency } from "../utils/formatters";

/** A number with a label, e.g. "Products 0". With `to`, it's a link. */
const StatCard = ({ label, value, to }) => {
  const linkProps = to && {
    as: Link,
    to,
    className: "block p-5 transition-shadow hover:shadow-card-hover",
  };

  return (
    <Card className="block p-5" {...linkProps}>
      <p className="text-xs font-medium uppercase tracking-wider text-ink-500">
        {label}
      </p>
      <p className="mt-2 text-2xl font-bold tracking-tight text-ink-900">
        {value}
      </p>
    </Card>
  );
};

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

const getOrdersToShip = () => getSellerOrders("placed");

/**
 * Seller home: shop details, totals, orders waiting to ship,
 * and the seller's products.
 */
const SellerDashboardPage = () => {
  const { seller } = useRequireSeller();
  const dashboard = useFetch(seller ? getSellerDashboard : null, [seller]);
  const products = useFetch(seller ? getMyProducts : null, [seller]);
  const toShip = useFetch(seller ? getOrdersToShip : null, [seller]);
  const shop = dashboard.data?.shop;

  const onDelete = async (product) => {
    const question = `Delete "${product.title}"? It will be removed from the shop.`;
    if (!window.confirm(question)) return;

    try {
      await deleteProduct(product.id);
      toast("Product deleted", { icon: "🗑️" });
      products.reload();
      dashboard.reload();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const onOrderUpdated = () => {
    toShip.reload();
    dashboard.reload();
  };

  return (
    <PageLayout>
      <header className="mb-8">
        <p className="text-2xs font-medium uppercase tracking-[0.18em] text-brand-700">
          Seller dashboard
        </p>
        <PageTitle className="mt-1">{shop?.shopName ?? "Your shop"}</PageTitle>
        {shop && (
          <p className="mt-1 text-sm text-ink-500">
            {shop.address.city}, {shop.address.country} · {shop.phone}
          </p>
        )}
      </header>

      <ShopStats request={dashboard} />
      <OrdersToShip request={toShip} onUpdated={onOrderUpdated} />
      <SellerProducts request={products} onDelete={onDelete} />
    </PageLayout>
  );
};

export default SellerDashboardPage;
