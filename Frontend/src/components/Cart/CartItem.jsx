import React from "react";
import { toast } from "react-hot-toast";
import { FiTrash2 } from "react-icons/fi";

import ProductLine from "../Product/ProductLine";
import IconButton from "../ui/IconButton";
import QuantityStepper from "../ui/QuantityStepper";
import useCart from "../../hooks/useCart";
import { maxAllowed } from "../../utils/cartLimits";
import { formatCurrency } from "../../utils/format";

/** One row on the Cart page: product, quantity, line price, remove. */
const CartItem = ({ product, quantity }) => {
  const cart = useCart();

  const removeFromCart = async () => {
    if (await cart.remove(product)) toast.success("Item removed");
  };

  return (
    <ProductLine
      product={product}
      actions={
        <>
          <span className="text-base font-semibold tabular-nums text-ink-900 sm:text-lg">
            {formatCurrency(product.price * quantity)}
          </span>
          <IconButton
            variant="outline"
            size="sm"
            aria-label={`Remove ${product.title} from cart`}
            onClick={removeFromCart}
          >
            <FiTrash2 className="h-4 w-4" />
          </IconButton>
        </>
      }
    >
      <div className="mt-1 flex items-center gap-3">
        <QuantityStepper
          size="sm"
          value={quantity}
          max={Math.max(quantity, maxAllowed(product))}
          onChange={(next) => cart.setQuantity(product, next)}
          label={`quantity of ${product.title}`}
        />
        {quantity > 1 && (
          <span className="text-xs text-ink-500">
            {formatCurrency(product.price)} each
          </span>
        )}
      </div>
    </ProductLine>
  );
};

export default CartItem;
