import { toast } from "react-hot-toast";
import useCart from "./useCart";
import useWishlist from "./useWishlist";
import { isOutOfStock } from "../utils/productHelpers";

/**
 * Cart and wishlist state of one product, plus the add / remove buttons'
 * actions. Shared by the product card and the product page.
 */
const useProductActions = (product) => {
  const cart = useCart();
  const wishlist = useWishlist();

  const inCart = cart.isInCart(product.id);
  const outOfStock = isOutOfStock(product);

  /**
   * Adds the product, or removes it if it's already in the cart.
   * Returns true if it was added.
   */
  const toggleCart = async ({
    quantity = 1,
    addedText = "Added to cart",
  } = {}) => {
    if (outOfStock) return false;
    if (inCart) {
      if (await cart.remove(product)) {
        toast("Removed from cart", { icon: "🗑️" });
      }
      return false;
    }
    const added = await cart.add(product, quantity);
    if (added) toast.success(addedText);
    return added;
  };

  return {
    inCart,
    outOfStock,
    toggleCart,
    inWishlist: wishlist.has(product.id),
    toggleWishlist: () => wishlist.toggle(product.id),
  };
};

export default useProductActions;
