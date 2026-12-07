import React from "react";
import { Link } from "react-router-dom";
import { FiPackage } from "react-icons/fi";

import Navbar from "../components/Header/Navbar";
import OrderCard from "../components/Orders/OrderCard";
import EmptyState from "../components/Body/EmptyState";
import Skeleton from "../components/ui/Skeleton";
import Button from "../components/ui/Button";
import useRequireAuth from "../hooks/useRequireAuth";
import useRequest from "../hooks/useRequest";
import { getMyOrders } from "../utils/orderApi";

const Orders = () => {
  const { user } = useRequireAuth();
  const {
    data: orders,
    loading,
    error,
  } = useRequest(user ? getMyOrders : null, [user]);

  return (
    <>
      <Navbar />
      <main className="container-page max-w-3xl py-8 lg:py-12">
        <h1 className="mb-8 text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">
          My orders
        </h1>

        {loading ? (
          <div className="flex flex-col gap-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-32 w-full" rounded="rounded-2xl" />
            ))}
          </div>
        ) : error ? (
          <EmptyState title="Couldn't load your orders" description={error} />
        ) : orders.length === 0 ? (
          <EmptyState
            title="No orders yet"
            description="When you place an order, it will show up here."
            icon={<FiPackage className="h-5 w-5" />}
          >
            <Link to="/">
              <Button variant="brand">Start shopping</Button>
            </Link>
          </EmptyState>
        ) : (
          <div className="flex flex-col gap-4">
            {orders.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </div>
        )}
      </main>
    </>
  );
};

export default Orders;
