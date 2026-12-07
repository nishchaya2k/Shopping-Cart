import React from "react";
import { Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import { FiTrash2 } from "react-icons/fi";

import IconButton from "../ui/IconButton";
import QuantityStepper from "../ui/QuantityStepper";
import useCart from "../../hooks/useCart";
import { maxAllowed } from "../../utils/cartLimits";
import { formatCategoryLabel, formatCurrency, truncate } from "../../utils/format";

/**
 * Single line-item inside the cart list.
 * Layout: image | title + meta + quantity | line price + remove button.
 */
const CartItem = ({ post, quantity }) => {
  const cart = useCart();

  const removeFromCart = async () => {
    if (await cart.remove(post)) toast.success("Item removed");
  };

  return (
    <div className="flex items-start gap-4 sm:gap-5">
      <Link
        to={`/products/${post.id}`}
        className="relative inline-flex h-24 w-24 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-b from-ink-50 to-ink-100 sm:h-28 sm:w-28"
      >
        <img
          src={post.image}
          alt={post.title}
          loading="lazy"
          className="h-[72%] w-[72%] object-contain mix-blend-multiply"
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="text-2xs font-medium uppercase tracking-wider text-ink-500">
          {formatCategoryLabel(post.category)}
        </span>
        <Link
          to={`/products/${post.id}`}
          className="line-clamp-2 text-sm font-semibold tracking-tight text-ink-900 hover:underline sm:text-base"
        >
          {post.title}
        </Link>
        <p className="hidden text-xs text-ink-500 sm:block">
          {truncate(post.description, 100)}
        </p>
        <div className="mt-1 flex items-center gap-3">
          <QuantityStepper
            size="sm"
            value={quantity}
            max={Math.max(quantity, maxAllowed(post))}
            onChange={(next) => cart.setQuantity(post, next)}
            label={`quantity of ${post.title}`}
          />
          {quantity > 1 && (
            <span className="text-xs text-ink-500">
              {formatCurrency(post.price)} each
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col items-end gap-3">
        <span className="text-base font-semibold tabular-nums text-ink-900 sm:text-lg">
          {formatCurrency(post.price * quantity)}
        </span>
        <IconButton
          variant="outline"
          size="sm"
          aria-label={`Remove ${post.title} from cart`}
          onClick={removeFromCart}
        >
          <FiTrash2 className="h-4 w-4" />
        </IconButton>
      </div>
    </div>
  );
};

export default CartItem;
