import React, { useState } from "react";
import { FiCheck, FiShoppingBag } from "react-icons/fi";

import Button from "../ui/Button";
import QuantitySelector from "../ui/QuantitySelector";
import WishlistButton from "../Wishlist/WishlistButton";
import useProductActions from "../../hooks/useProductActions";
import { getMaxQuantity } from "../../utils/cartLimits";

/** Quantity, add to / remove from cart, and the wishlist heart. */
const PurchaseActions = ({ product }) => {
  const { inCart, outOfStock, toggleCart, inWishlist, toggleWishlist } =
    useProductActions(product);
  const [quantity, setQuantity] = useState(1);

  const onCartClick = async () => {
    const added = await toggleCart({
      quantity,
      addedText: `Added ${quantity} × to cart`,
    });
    if (added) setQuantity(1);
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
        saved={inWishlist}
        onClick={toggleWishlist}
        variant="outline"
        size="lg"
        iconClassName="h-5 w-5"
      />
    </div>
  );
};

export default PurchaseActions;
