import React, { useState } from "react";
import { FiCheck, FiShoppingCart } from "react-icons/fi";

import Button from "../ui/Button";
import ProductThumbnail from "../Product/ProductThumbnail";
import useCart from "../../hooks/useCart";
import { formatCurrency } from "../../utils/formatters";

/**
 * The assistant never adds to the cart by itself: it offers, and the buyer
 * confirms here. Adding goes through the normal cart code, so the navbar
 * count and the Cart page update too.
 */
const AssistantAddToCartCard = ({ display, onResolve }) => {
  const cart = useCart();
  const [adding, setAdding] = useState(false);
  const { product, quantity, outcome } = display;

  const confirm = async () => {
    setAdding(true);
    const wasAdded = await cart.add(product, quantity);
    setAdding(false);
    if (wasAdded) {
      onResolve(
        "added",
        `[The buyer pressed Add: ${quantity} x ${product.title} is now in the cart.]`,
      );
    }
  };

  const decline = () =>
    onResolve(
      "declined",
      `[The buyer chose not to add ${product.title} to the cart.]`,
    );

  return (
    <div className="rounded-xl border border-brand-200 bg-brand-50/60 p-3">
      <div className="flex items-center gap-3">
        <ProductThumbnail src={product.image} alt="" size="sm" />
        <div className="min-w-0 flex-1">
          <p className="text-2xs font-semibold uppercase tracking-wide text-brand-700">
            Add to cart?
          </p>
          <p className="line-clamp-2 text-[13px] font-medium leading-snug text-ink-900">
            {product.title}
          </p>
          <p className="mt-0.5 text-xs text-ink-600">
            {quantity} x {formatCurrency(product.price)} ={" "}
            <span className="font-semibold text-ink-900">
              {formatCurrency(product.price * quantity)}
            </span>
          </p>
        </div>
      </div>

      {outcome === "added" ? (
        <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-brand-700">
          <FiCheck className="h-3.5 w-3.5" /> Added to your cart
        </p>
      ) : outcome === "declined" ? (
        <p className="mt-3 text-xs text-ink-500">Not added</p>
      ) : (
        <div className="mt-3 flex gap-2">
          <Button
            size="xs"
            variant="brand"
            onClick={confirm}
            loading={adding}
            leftIcon={<FiShoppingCart className="h-3.5 w-3.5" />}
          >
            Add to cart
          </Button>
          <Button
            size="xs"
            variant="secondary"
            onClick={decline}
            disabled={adding}
          >
            No thanks
          </Button>
        </div>
      )}
    </div>
  );
};

export default AssistantAddToCartCard;
