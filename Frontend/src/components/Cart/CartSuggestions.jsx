import React, { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import { FiPlus } from "react-icons/fi";

import ProductThumbnail from "../Product/ProductThumbnail";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import useCart from "../../hooks/useCart";
import useFetch from "../../hooks/useFetch";
import { getCartSuggestions } from "../../services/productApi";
import { formatCurrency } from "../../utils/formatters";

const MAX_SHOWN = 4;

/** One suggested product: picture, why it was picked, price and a quick Add. */
const SuggestionCard = ({ product }) => {
  const { add } = useCart();
  const [adding, setAdding] = useState(false);

  const handleAdd = async () => {
    setAdding(true);
    if (await add(product)) toast.success("Added to cart");
    setAdding(false);
  };

  return (
    <div className="flex h-full flex-col gap-3 rounded-xl border border-ink-200/80 bg-white p-4">
      <Link to={`/products/${product.id}`} className="flex items-start gap-3">
        <ProductThumbnail src={product.image} alt={product.title} size="md" />
        <span className="line-clamp-2 text-sm font-medium text-ink-900 hover:underline">
          {product.title}
        </span>
      </Link>

      <Badge tone="brand" size="xs" className="self-start">
        {product.reason}
      </Badge>

      <div className="mt-auto flex items-center justify-between">
        <span className="text-sm font-semibold text-ink-900">
          {formatCurrency(product.price)}
        </span>
        <Button
          variant="secondary"
          size="sm"
          leftIcon={<FiPlus className="h-3.5 w-3.5" />}
          onClick={handleAdd}
          disabled={adding}
        >
          Add
        </Button>
      </div>
    </div>
  );
};

/**
 * "Goes well with your cart": smart picks based on what's in the cart
 * (bought together before, matching categories, similar price).
 * Hidden when there is nothing to suggest or it couldn't be loaded.
 */
const CartSuggestions = ({ cartItems }) => {
  // Same products in the cart = same ids, so changing a quantity won't reload
  const cartIds = cartItems
    .map((entry) => entry.item.id)
    .sort()
    .join(",");
  const { data: suggestions } = useFetch(
    () => getCartSuggestions(cartIds, MAX_SHOWN),
    [cartIds],
  );
  if (!suggestions?.length) return null;

  return (
    <section aria-labelledby="cart-suggestions" className="mt-10">
      <h2
        id="cart-suggestions"
        className="text-lg font-bold tracking-tight text-ink-900"
      >
        Goes well with your cart
      </h2>
      <p className="mt-1 text-sm text-ink-500">
        Picked for you from what's in your cart.
      </p>
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {suggestions.map((product) => (
          <SuggestionCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
};

export default CartSuggestions;
