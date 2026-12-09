import React from "react";
import { Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import { FiBox, FiPlus } from "react-icons/fi";

import Navbar from "../../components/Header/Navbar";
import EmptyState from "../../components/Body/EmptyState";
import Skeleton from "../../components/ui/Skeleton";
import Button from "../../components/ui/Button";
import StatTile from "../../components/Seller/StatTile";
import SellerProductRow from "../../components/Seller/SellerProductRow";
import useRequireSeller from "../../hooks/useRequireSeller";
import useRequest from "../../hooks/useRequest";
import {
  deleteProduct,
  getMyProducts,
  getSellerDashboard,
} from "../../utils/sellerApi";
import { formatCurrency } from "../../utils/format";

/**
 * Seller home: shop details, totals, and the seller's products.
 * Orders and sales come in a later phase.
 */
const SellerDashboard = () => {
  const { seller } = useRequireSeller();
  const dashboard = useRequest(seller ? getSellerDashboard : null, [seller]);
  const products = useRequest(seller ? getMyProducts : null, [seller]);
  const shop = dashboard.data?.shop;

  const onDelete = async (product) => {
    if (
      !window.confirm(
        `Delete "${product.title}"? It will be removed from the shop.`,
      )
    ) {
      return;
    }
    try {
      await deleteProduct(product.id);
      toast("Product deleted", { icon: "🗑️" });
      products.reload();
      dashboard.reload();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const addButton = (
    <Link to="/seller/products/new">
      <Button variant="brand" leftIcon={<FiPlus className="h-4 w-4" />}>
        Add product
      </Button>
    </Link>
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
            {shop?.shopName ?? "Your shop"}
          </h1>
          {shop && (
            <p className="mt-1 text-sm text-ink-500">
              {shop.address.city}, {shop.address.country} · {shop.phone}
            </p>
          )}
        </header>

        {dashboard.loading ? (
          <Skeleton className="h-28 w-full" rounded="rounded-2xl" />
        ) : dashboard.error ? (
          <EmptyState
            title="Couldn't load your shop"
            description={dashboard.error}
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatTile label="Products" value={dashboard.data.products} />
            <StatTile label="Orders" value={dashboard.data.orders} />
            <StatTile
              label="Sales"
              value={formatCurrency(dashboard.data.sales)}
            />
          </div>
        )}

        <section aria-labelledby="my-products" className="mt-10">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2
              id="my-products"
              className="text-lg font-bold tracking-tight text-ink-900"
            >
              Your products
            </h2>
            {products.data?.length > 0 && addButton}
          </div>

          {products.loading ? (
            <Skeleton className="h-40 w-full" rounded="rounded-2xl" />
          ) : products.error ? (
            <EmptyState
              title="Couldn't load your products"
              description={products.error}
            />
          ) : products.data.length === 0 ? (
            <EmptyState
              title="No products yet"
              description="Add your first product and it will show up in the shop."
              icon={<FiBox className="h-5 w-5" />}
            >
              {addButton}
            </EmptyState>
          ) : (
            <ul className="divide-y divide-ink-200/70 rounded-2xl border border-ink-200/80 bg-white shadow-card">
              {products.data.map((product) => (
                <li key={product.id} className="px-5 py-5 sm:px-6">
                  <SellerProductRow product={product} onDelete={onDelete} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </>
  );
};

export default SellerDashboard;
