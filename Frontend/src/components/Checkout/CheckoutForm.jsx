import React, { useState } from "react";
import { Link } from "react-router-dom";

import AddressForm, { REQUIRED_ADDRESS_FIELDS } from "./AddressForm";
import CheckoutItems from "./CheckoutItems";
import OrderSummary from "./OrderSummary";
import Button from "../ui/Button";
import Card from "../ui/Card";
import FormError from "../ui/FormError";
import { calculateTotals } from "../../utils/cartTotals";

const findMissingFields = (address) =>
  Object.fromEntries(
    REQUIRED_ADDRESS_FIELDS.filter((field) => !address[field]?.trim()).map(
      (field) => [field, "Required"],
    ),
  );

/**
 * Shipping address, payment note and order summary.
 * onSubmit(address) places the order and should throw an Error on failure.
 */
const CheckoutForm = ({ items, initialAddress, onSubmit }) => {
  const [address, setAddress] = useState(initialAddress);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [placing, setPlacing] = useState(false);

  const updateField = (name, value) => {
    setAddress((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const missing = findMissingFields(address);
    setFieldErrors(missing);
    if (Object.keys(missing).length) return;

    setPlacing(true);
    try {
      await onSubmit(address);
    } catch (err) {
      setError(err.message);
      setPlacing(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="grid grid-cols-1 gap-8 lg:grid-cols-3"
    >
      <Card as="section" className="p-6 lg:col-span-2">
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
        <p className="text-sm text-ink-600">Pay on delivery. No card needed.</p>
      </Card>

      <OrderSummary
        totals={calculateTotals(items)}
        className="lg:sticky lg:top-24"
      >
        <div className="mt-4">
          <CheckoutItems
            items={items.map(({ item, quantity }) => ({ ...item, quantity }))}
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
  );
};

export default CheckoutForm;
