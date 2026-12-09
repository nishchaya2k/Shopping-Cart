import React, { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { FiArrowRight, FiShoppingBag } from "react-icons/fi";

import Navbar from "../components/Header/Navbar";
import CartItem from "../components/Body/CartItem";
import Button from "../components/ui/Button";
import EmptyState from "../components/Body/EmptyState";
import OrderSummary from "../components/Checkout/OrderSummary";
import CartSuggestions from "../components/Cart/CartSuggestions";
import { formatCurrency } from "../utils/format";
import useCart from "../hooks/useCart";
import { calculateTotals, FREE_SHIPPING_THRESHOLD } from "../utils/cartTotals";

const Cart = () => {
  const { items: cart } = useCart();

  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  // Checkout page sends guests to Sign in and back
  const totals = useMemo(() => calculateTotals(cart), [cart]);

  return (
    <>
      <Navbar />
      <main className="container-page py-8 lg:py-12">
        <header className="mb-8 flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">
            Your cart
          </h1>
          <p className="text-sm text-ink-500">
            {totals.itemCount === 0
              ? "Your cart is empty."
              : `${totals.itemCount} item${totals.itemCount === 1 ? "" : "s"} ready for checkout.`}
          </p>
        </header>

        {cart.length > 0 ? (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            <section
              aria-label="Cart items"
              className="rounded-2xl border border-ink-200/80 bg-white shadow-card lg:col-span-2"
            >
              <ul className="divide-y divide-ink-200/70">
                {cart.map((cartItem) => (
                  <li key={cartItem.item.id} className="px-5 py-5 sm:px-6">
                    <CartItem
                      post={cartItem.item}
                      quantity={cartItem.quantity}
                    />
                  </li>
                ))}
              </ul>
            </section>

            <OrderSummary totals={totals} className="lg:sticky lg:top-24">
              <Button
                variant="brand"
                size="lg"
                fullWidth
                className="mt-5"
                rightIcon={<FiArrowRight className="h-4 w-4" />}
                onClick={() => navigate("/checkout")}
              >
                {user ? "Checkout" : "Sign in to checkout"}
              </Button>
              <p className="mt-3 text-center text-xs text-ink-500">
                Free shipping on orders above{" "}
                {formatCurrency(FREE_SHIPPING_THRESHOLD)}.
              </p>
            </OrderSummary>
          </div>
        ) : (
          <EmptyState
            title="Your cart is empty"
            description="Looks like you haven't added anything yet. Explore our latest collection to get started."
            icon={<FiShoppingBag className="h-5 w-5" />}
          >
            <Link to="/">
              <Button variant="brand" size="md">
                Continue shopping
              </Button>
            </Link>
          </EmptyState>
        )}

        {cart.length > 0 && <CartSuggestions cartItems={cart} />}
      </main>
    </>
  );
};

export default Cart;
