import useFetch from "./useFetch";
import { getCartSuggestions } from "../services/productApi";

/**
 * Products that go well with what's in the cart (picked by the backend).
 * Refetches whenever the cart's products change. Returns [] while loading,
 * when the cart is empty, or if the backend can't answer.
 */
const useCartSuggestions = (cartItems, limit = 4) => {
  const ids = cartItems
    .map((entry) => entry.item.id)
    .sort()
    .join(",");

  const { data, loading } = useFetch(
    ids ? () => getCartSuggestions(ids, limit) : null,
    [ids, limit],
  );

  return { suggestions: Array.isArray(data) ? data : [], loading };
};

export default useCartSuggestions;
