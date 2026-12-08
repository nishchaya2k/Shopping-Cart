import React from "react";
import SuggestionCard from "./SuggestionCard";
import useCartSuggestions from "../../hooks/useCartSuggestions";

/**
 * "Goes well with your cart": smart picks based on what's in the cart
 * (bought together before, matching categories, similar price).
 * Hidden when there is nothing to suggest.
 */
const CartSuggestions = ({ cartItems }) => {
  const { suggestions } = useCartSuggestions(cartItems);
  if (!suggestions.length) return null;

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
