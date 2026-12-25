import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "react-hot-toast";

import CheckoutForm from "../components/Checkout/CheckoutForm";
import Navbar from "../components/Header/Navbar";
import PageLayout from "../components/Layout/PageLayout";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import PageTitle from "../components/ui/PageTitle";
import useCart from "../hooks/useCart";
import useRequireAuth from "../hooks/useRequireAuth";
import { fetchCart } from "../redux/Slices/CartSlice";
import { placeOrder } from "../services/orderApi";

/** /checkout  turns the saved cart into an order (signed-in users) */
const CheckoutPage = () => {
  const { user } = useRequireAuth();
  const { items } = useCart();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  if (!user) return <Navbar />; // useRequireAuth is sending guests to Sign in

  const onPlaceOrder = async (address) => {
    try {
      const order = await placeOrder(address);
      toast.success("Order placed!");
      navigate(`/orders/${order.id}`, { replace: true });
    } finally {
      // The server emptied the cart, or its stock changed: show the latest
      dispatch(fetchCart());
    }
  };

  return (
    <PageLayout>
      <PageTitle className="mb-8">Checkout</PageTitle>

      {items.length === 0 ? (
        <EmptyState
          title="Your cart is empty"
          description="Add something to your cart before checking out."
        >
          <Link to="/">
            <Button variant="brand">Continue shopping</Button>
          </Link>
        </EmptyState>
      ) : (
        <CheckoutForm
          items={items}
          initialAddress={{ fullName: user.fullName }}
          onSubmit={onPlaceOrder}
        />
      )}
    </PageLayout>
  );
};

export default CheckoutPage;
