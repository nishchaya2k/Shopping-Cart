import React from "react";
import { FiBox } from "react-icons/fi";

import Navbar from "../../components/Header/Navbar";
import EmptyState from "../../components/Body/EmptyState";
import Skeleton from "../../components/ui/Skeleton";
import StatTile from "../../components/Seller/StatTile";
import useRequireSeller from "../../hooks/useRequireSeller";
import useRequest from "../../hooks/useRequest";
import { getSellerDashboard } from "../../utils/sellerApi";
import { formatCurrency } from "../../utils/format";

/**
 * Seller home. Empty for now: products, orders and sales come in later phases.
 */
const SellerDashboard = () => {
  const { seller } = useRequireSeller();
  const { data, loading, error } = useRequest(
    seller ? getSellerDashboard : null,
    [seller],
  );

  return (
    <>
      <Navbar />
      <main className="container-page py-8 lg:py-12">
        <header className="mb-8">
          <p className="text-2xs font-medium uppercase tracking-[0.18em] text-brand-700">
            Seller dashboard
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">
            {data?.shop?.shopName ?? "Your shop"}
          </h1>
          {data?.shop && (
            <p className="mt-1 text-sm text-ink-500">
              {data.shop.address.city}, {data.shop.address.country} ·{" "}
              {data.shop.phone}
            </p>
          )}
        </header>

        {loading ? (
          <Skeleton className="h-28 w-full" rounded="rounded-2xl" />
        ) : error ? (
          <EmptyState title="Couldn't load your shop" description={error} />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <StatTile label="Products" value={data.products} />
              <StatTile label="Orders" value={data.orders} />
              <StatTile label="Sales" value={formatCurrency(data.sales)} />
            </div>
            <div className="mt-8">
              <EmptyState
                title="No products yet"
                description="Adding your own products is coming next."
                icon={<FiBox className="h-5 w-5" />}
              />
            </div>
          </>
        )}
      </main>
    </>
  );
};

export default SellerDashboard;
