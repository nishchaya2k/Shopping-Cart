import React from "react";
import { useDispatch } from "react-redux";
import { toast } from "react-hot-toast";
import { FiHeart } from "react-icons/fi";

import ProductLine from "./ProductLine";
import IconButton from "../ui/IconButton";
import Button from "../ui/Button";
import { toggleWishlist } from "../../redux/Slices/WishlistSlice";
import useCart from "../../hooks/useCart";
import { formatCurrency } from "../../utils/format";

/** One saved product on the Wishlist page. */
const WishlistItem = ({ post }) => {
  const dispatch = useDispatch();
  const cart = useCart();

  const removeFromWishlist = () => {
    dispatch(toggleWishlist(post.id));
    toast.success("Removed from wishlist");
  };

  const addToCart = async () => {
    if (await cart.add(post)) toast.success("Added to cart");
  };

  const addButton = (
    <Button variant="secondary" size="sm" onClick={addToCart}>
      Add to cart
    </Button>
  );

  return (
    <ProductLine
      product={post}
      actions={
        <>
          <span className="text-base font-semibold tabular-nums text-ink-900 sm:text-lg">
            {formatCurrency(post.price)}
          </span>
          <div className="hidden sm:block">{addButton}</div>
          <IconButton
            variant="outline"
            size="sm"
            aria-label={`Remove ${post.title} from wishlist`}
            onClick={removeFromWishlist}
          >
            <FiHeart className="h-4 w-4 fill-red-500 text-red-500" />
          </IconButton>
        </>
      }
    >
      {/* On phones the button sits under the title instead */}
      <div className="mt-1 sm:hidden">{addButton}</div>
    </ProductLine>
  );
};

export default WishlistItem;
