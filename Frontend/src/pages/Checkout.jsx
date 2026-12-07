import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "react-hot-toast";

import Navbar from "../components/Header/Navbar";
import AddressForm, {
  REQUIRED_ADDRESS_FIELDS,
} from "../components/Checkout/AddressForm";
import CheckoutItems from "../components/Checkout/CheckoutItems";
import OrderSummary from "../components/Checkout/OrderSummary";
import FormError from "../components/Auth/FormError";
import EmptyState from "../components/Body/EmptyState";
import Button from "../components/ui/Button";
import useCart from "../hooks/useCart";
import useRequireAuth from "../hooks/useRequireAuth";
import { calculateTotals } from "../utils/cartTotals";
import { placeOrder } from "../utils/orderApi";
import { fetchCart } from "../redux/Slices/CartSlice";

const Checkout = () => {
  const { user } = useRequireAuth();
  const { items } = useCart();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [address, setAddress] = useState({ fullName: user?.fullName ?? "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [placing, setPlacing] = useState(false);

  const totals = useMemo(() => calculateTotals(items), [items]);

  if (!user) return <Navbar />; // useRequireAuth is sending guests to Sign in

  const updateField = (name, value) => {
    setAddress((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const onPlaceOrder = async (event) => {
    event.preventDefault();
    setError("");

    const missing = {};
    REQUIRED_ADDRESS_FIELDS.forEach((field) => {
      if (!address[field]?.trim()) missing[field] = "Required";
    });
    setFieldErrors(missing);
    if (Object.keys(missing).length) return;

    setPlacing(true);
    try {
      const order = await placeOrder(address);
      dispatch(fetchCart()); // the server emptied the cart
      toast.success("Order placed!");
      navigate(`/orders/${order.id}`, { replace: true });
    } catch (err) {
      setError(err.message);
      dispatch(fetchCart()); // stock may have changed; show the latest cart
      setPlacing(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className="container-page py-8 lg:py-12">
        <h1 className="mb-8 text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">
          Checkout
        </h1>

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
          <form
            onSubmit={onPlaceOrder}
            noValidate
            className="grid grid-cols-1 gap-8 lg:grid-cols-3"
          >
            <section className="rounded-2xl border border-ink-200/80 bg-white p-6 shadow-card lg:col-span-2">
              <h2 className="mb-4 text-base font-semibold text-ink-900">
                Shipping address
              </h2>
              <AddressForm
                address={address}
                onChange={updateField}
                errors={fieldErrors}
              />
              <h2 className="mb-1 mt-8 text-base font-semibold text-ink-900">
                Payment
              </h2>
              <p className="text-sm text-ink-600">
                Pay on delivery. No card needed.
              </p>
            </section>

            <OrderSummary totals={totals} className="lg:sticky lg:top-24">
              <div className="mt-4">
                <CheckoutItems
                  items={items.map(({ item, quantity }) => ({
                    ...item,
                    quantity,
                  }))}
                />
              </div>
              <div className="mt-4 flex flex-col gap-3">
                <FormError message={error} />
                <Button
                  type="submit"
                  variant="brand"
                  size="lg"
                  fullWidth
                  loading={placing}
                >
                  Place order
                </Button>
                <Link
                  to="/cart"
                  className="text-center text-sm text-brand-700 hover:underline"
                >
                  Back to cart
                </Link>
              </div>
            </OrderSummary>
          </form>
        )}
      </main>
    </>
  );
};

export default Checkout;
