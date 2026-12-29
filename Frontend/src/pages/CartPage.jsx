import React, { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import { FiArrowRight, FiShoppingBag, FiTrash2 } from "react-icons/fi";

import CartSuggestions from "../components/Cart/CartSuggestions";
import OrderSummary from "../components/Checkout/OrderSummary";
import PageLayout from "../components/Layout/PageLayout";
import ProductRow from "../components/Product/ProductRow";
import ProductRowList from "../components/Product/ProductRowList";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import IconButton from "../components/ui/IconButton";
import PageTitle from "../components/ui/PageTitle";
import QuantitySelector from "../components/ui/QuantitySelector";
import useCart from "../hooks/useCart";
import { getMaxQuantity } from "../utils/cartLimits";
import { calculateTotals, FREE_SHIPPING_THRESHOLD } from "../utils/cartTotals";
import { formatCount, formatCurrency } from "../utils/formatters";

/** One row on the Cart page: product, quantity, line price, remove. */
const CartItem = ({ product, quantity }) => {
  const cart = useCart();

  const removeFromCart = async () => {
    if (await cart.remove(product)) toast.success("Item removed");
  };

  return (
    <ProductRow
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
        <QuantitySelector
          size="sm"
          value={quantity}
          max={Math.max(quantity, getMaxQuantity(product))}
          onChange={(next) => cart.setQuantity(product, next)}
          label={`quantity of ${product.title}`}
        />
        {quantity > 1 && (
          <span className="text-xs text-ink-500">
            {formatCurrency(product.price)} each
          </span>
        )}
      </div>
    </ProductRow>
  );
};

const CartPage = () => {
  const { items } = useCart();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const totals = useMemo(() => calculateTotals(items), [items]);
  const isEmpty = items.length === 0;

  return (
    <PageLayout>
      <header className="mb-8 flex flex-col gap-1">
        <PageTitle>Your cart</PageTitle>
        <p className="text-sm text-ink-500">
          {isEmpty
            ? "Your cart is empty."
            : `${formatCount(totals.itemCount, "item")} ready for checkout.`}
        </p>
      </header>

      {isEmpty ? (
        <EmptyState
          title="Your cart is empty"
          description="Looks like you haven't added anything yet. Explore our latest collection to get started."
          icon={<FiShoppingBag className="h-5 w-5" />}
        >
          <Link to="/">
            <Button variant="brand" size="md">
              Continue shopping
            </Button>
          </Link>
        </EmptyState>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            <ProductRowList label="Cart items" className="lg:col-span-2">
              {items.map(({ item, quantity }) => (
                <CartItem key={item.id} product={item} quantity={quantity} />
              ))}
            </ProductRowList>

            <OrderSummary totals={totals} className="lg:sticky lg:top-24">
              {/* The Checkout page sends guests to Sign in and back */}
              <Button
                variant="brand"
                size="lg"
                fullWidth
                className="mt-5"
                rightIcon={<FiArrowRight className="h-4 w-4" />}
                onClick={() => navigate("/checkout")}
              >
                {user ? "Checkout" : "Sign in to checkout"}
              </Button>
              <p className="mt-3 text-center text-xs text-ink-500">
                Free shipping on orders above{" "}
                {formatCurrency(FREE_SHIPPING_THRESHOLD)}.
              </p>
            </OrderSummary>
          </div>

          <CartSuggestions cartItems={items} />
        </>
      )}
    </PageLayout>
  );
};

export default CartPage;
