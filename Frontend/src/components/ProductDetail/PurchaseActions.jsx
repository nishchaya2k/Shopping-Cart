import React, { useState } from "react";
import { toast } from "react-hot-toast";
import { FiCheck, FiShoppingBag } from "react-icons/fi";

import Button from "../ui/Button";
import QuantitySelector from "../ui/QuantitySelector";
import WishlistButton from "../Wishlist/WishlistButton";
import useCart from "../../hooks/useCart";
import useWishlist from "../../hooks/useWishlist";
import { getMaxQuantity } from "../../utils/cartLimits";
import { isOutOfStock } from "../../utils/productHelpers";

/** Quantity, add to / remove from cart, and the wishlist heart. */
const PurchaseActions = ({ product }) => {
  const cart = useCart();
  const wishlist = useWishlist();
  const [quantity, setQuantity] = useState(1);

  const inCart = cart.isInCart(product.id);
  const outOfStock = isOutOfStock(product);

  const onCartClick = async () => {
    if (inCart) {
      const removed = await cart.remove(product);
      if (removed) toast("Removed from cart", { icon: "🗑️" });
      return;
    }
    const added = await cart.add(product, quantity);
    if (added) {
      toast.success(`Added ${quantity} × to cart`);
      setQuantity(1);
    }
  };

  const cartLabel = inCart ? "Remove from cart" : "Add to cart";
  const CartIcon = inCart ? FiCheck : FiShoppingBag;

  return (
    <div className="mt-7 flex items-stretch gap-3">
      <QuantitySelector
        value={quantity}
        onChange={setQuantity}
        max={Math.max(1, getMaxQuantity(product))}
        disabled={outOfStock || inCart}
      />
      <Button
        variant="primary"
        size="lg"
        onClick={onCartClick}
        disabled={outOfStock}
        leftIcon={<CartIcon className="h-4 w-4" />}
        className="flex-1"
      >
        {outOfStock ? "Out of stock" : cartLabel}
      </Button>
      <WishlistButton
        saved={wishlist.has(product.id)}
        onClick={() => wishlist.toggle(product.id)}
        variant="outline"
        size="lg"
        iconClassName="h-5 w-5"
      />
    </div>
  );
};

export default PurchaseActions;
