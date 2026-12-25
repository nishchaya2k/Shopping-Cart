import React from "react";
import { FiCheck, FiPlus, FiShoppingBag } from "react-icons/fi";
import { joinClassNames } from "../../utils/joinClassNames";

/** Wide button over the picture, shown on hover (always on phones). */
export const QuickAddButton = ({ inCart, outOfStock, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={outOfStock}
    aria-label={inCart ? "Remove from cart" : "Quick add"}
    className={joinClassNames(
      "pointer-events-auto inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg text-sm font-medium",
      "bg-ink-900 text-white shadow-soft transition-[background-color,transform] duration-200 ease-out",
      "hover:bg-ink-800 active:scale-[0.99] active:bg-ink-950",
      "disabled:cursor-not-allowed disabled:bg-ink-300 disabled:active:scale-100",
    )}
  >
    {inCart ? (
      <>
        <FiCheck className="h-4 w-4 shrink-0" />
        In your cart
      </>
    ) : outOfStock ? (
      "Out of stock"
    ) : (
      <>
        <FiPlus className="h-4 w-4 shrink-0" />
        Quick add
      </>
    )}
  </button>
);

/** Small "Add" / "Added" button next to the price. */
export const AddToCartButton = ({ inCart, outOfStock, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={outOfStock}
    aria-label={inCart ? "Remove from cart" : "Add to cart"}
    className={joinClassNames(
      "inline-flex h-9 min-w-[4.5rem] shrink-0 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold",
      "transition-[background-color,color,transform,box-shadow] duration-200 ease-out",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50 focus-visible:ring-offset-2",
      "active:scale-[0.98] disabled:active:scale-100",
      inCart
        ? "bg-brand-50 text-brand-800 ring-1 ring-inset ring-brand-200/80 hover:bg-brand-100"
        : "bg-ink-900 text-white shadow-xs hover:bg-ink-800",
      outOfStock &&
        "cursor-not-allowed bg-ink-200 text-ink-500 ring-0 hover:bg-ink-200",
    )}
  >
    {inCart ? (
      <>
        <FiCheck className="h-3.5 w-3.5 shrink-0" />
        Added
      </>
    ) : (
      <>
        <FiShoppingBag className="h-3.5 w-3.5 shrink-0" />
        Add
      </>
    )}
  </button>
);
