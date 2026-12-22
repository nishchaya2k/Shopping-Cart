import React from "react";
import { toast } from "react-hot-toast";

import PageLayout from "../../components/Layout/PageLayout";
import OrdersToShip from "../../components/Seller/OrdersToShip";
import SellerProducts from "../../components/Seller/SellerProducts";
import ShopStats from "../../components/Seller/ShopStats";
import PageTitle from "../../components/ui/PageTitle";
import useRequest from "../../hooks/useRequest";
import useRequireSeller from "../../hooks/useRequireSeller";
import {
  deleteProduct,
  getMyProducts,
  getSellerDashboard,
  getSellerOrders,
} from "../../services/sellerApi";

const getOrdersToShip = () => getSellerOrders("placed");

/**
 * Seller home: shop details, totals, orders waiting to ship,
 * and the seller's products.
 */
const SellerDashboard = () => {
  const { seller } = useRequireSeller();
  const dashboard = useRequest(seller ? getSellerDashboard : null, [seller]);
  const products = useRequest(seller ? getMyProducts : null, [seller]);
  const toShip = useRequest(seller ? getOrdersToShip : null, [seller]);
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

export default SellerDashboard;
