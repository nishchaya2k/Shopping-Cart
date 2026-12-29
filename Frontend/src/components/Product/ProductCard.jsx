import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { FiCheck, FiPlus, FiShoppingBag } from "react-icons/fi";

import ProductPrice from "./ProductPrice";
import RatingStars from "./RatingStars";
import StockLabel from "./StockLabel";
import Badge from "../ui/Badge";
import WishlistButton from "../Wishlist/WishlistButton";
import useCart from "../../hooks/useCart";
import useWishlist from "../../hooks/useWishlist";
import { hasFreeShipping } from "../../utils/cartTotals";
import { formatCategoryLabel, truncate } from "../../utils/formatters";
import { joinClassNames } from "../../utils/joinClassNames";
import {
  getDiscountPercent,
  isBestseller,
  isNewArrival,
  isOutOfStock,
} from "../../utils/productHelpers";

/** The card's picture, with a shimmer until it has loaded. */
const ProductCardImage = ({ src, alt }) => {
  const [loaded, setLoaded] = useState(false);
  return (
    <>
      {!loaded && <div aria-hidden className="skeleton absolute inset-0" />}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        className={joinClassNames(
          "absolute inset-0 m-auto h-[76%] w-[76%] object-contain mix-blend-multiply",
          "transition-transform duration-300 ease-out will-change-transform",
          "group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100",
          loaded ? "opacity-100" : "opacity-0",
        )}
      />
    </>
  );
};

/** "−20%", "New" and "Bestseller" badges, whichever apply. */
const ProductBadges = ({ product }) => {
  const discount = getDiscountPercent(product);
  return (
    <>
      {discount > 0 && (
        <Badge tone="danger" size="sm" className="shadow-xs">
          −{discount}%
        </Badge>
      )}
      {isNewArrival(product) && (
        <Badge tone="dark" size="sm" className="shadow-xs">
          New
        </Badge>
      )}
      {isBestseller(product) && (
        <Badge tone="accent" size="sm" className="shadow-xs">
          Bestseller
        </Badge>
      )}
    </>
  );
};

/** Wide button over the picture, shown on hover (always on phones). */
const QuickAddButton = ({ inCart, outOfStock, onClick }) => (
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
const AddToCartButton = ({ inCart, outOfStock, onClick }) => (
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

/**
 * Product card — layout is flex column with `mt-auto` footer so every card
 * aligns price + CTA on the same baseline in the grid. The whole card opens
 * the product; its buttons stop the click from reaching the card.
 */
const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const cart = useCart();
  const wishlist = useWishlist();

  const inCart = cart.isInCart(product.id);
  const inWishlist = wishlist.has(product.id);
  const outOfStock = isOutOfStock(product);

  const openProduct = () => navigate(`/products/${product.id}`);

  const onKeyDown = (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openProduct();
    }
  };

  const onCartClick = async (event) => {
    event.stopPropagation(); // don't open the product page
    if (inCart) {
      const removed = await cart.remove(product);
      if (removed) toast("Removed from cart", { icon: "🗑️" });
    } else {
      const added = await cart.add(product);
      if (added) toast.success("Added to cart");
    }
  };

  const onWishlistClick = (event) => {
    event.stopPropagation();
    wishlist.toggle(product.id);
    toast(inWishlist ? "Removed from wishlist" : "Added to wishlist", {
      icon: inWishlist ? "💔" : "❤️",
    });
  };

  return (
    <article
      tabIndex={0}
      role="link"
      aria-label={product.title}
      onClick={openProduct}
      onKeyDown={onKeyDown}
      className={joinClassNames(
        "group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl bg-white",
        "border border-ink-200/70 shadow-card",
        "transition-[transform,box-shadow,border-color] duration-200 ease-out",
        "hover:-translate-y-px hover:border-ink-200 hover:shadow-card-hover",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50 focus-visible:ring-offset-2",
      )}
    >
      <div className="relative aspect-[4/5] shrink-0 overflow-hidden bg-gradient-to-b from-ink-50 to-ink-100/90">
        <ProductCardImage src={product.image} alt={product.title} />

        <div className="pointer-events-none absolute inset-x-2.5 bottom-2.5 translate-y-1 opacity-0 transition-[opacity,transform] duration-300 ease-out max-md:pointer-events-auto max-md:translate-y-0 max-md:opacity-100 md:group-hover:pointer-events-auto md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-within:pointer-events-auto md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100">
          <QuickAddButton
            inCart={inCart}
            outOfStock={outOfStock}
            onClick={onCartClick}
          />
        </div>

        <div className="absolute left-2.5 top-2.5 flex max-w-[calc(100%-3.5rem)] flex-col items-start gap-1">
          <ProductBadges product={product} />
        </div>

        <div className="absolute right-2.5 top-2.5 opacity-100 transition-opacity duration-200 ease-out md:opacity-0 md:group-focus-within:opacity-100 md:group-hover:opacity-100">
          <WishlistButton
            saved={inWishlist}
            onClick={onWishlistClick}
            variant="subtle"
            size="sm"
            className="shadow-xs ring-1 ring-black/5"
          />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 px-4 pb-4 pt-3">
        <div className="flex min-h-[1.125rem] items-start justify-between gap-2">
          <span className="truncate text-2xs font-medium uppercase tracking-wider text-ink-500">
            {formatCategoryLabel(product.category)}
          </span>
          <span className="shrink-0 text-2xs">
            <StockLabel product={product} className="gap-1" />
          </span>
        </div>

        <h3
          className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-snug tracking-tight text-ink-900"
          title={product.title}
        >
          {product.title}
        </h3>

        <p
          className="line-clamp-2 min-h-[2.375rem] text-xs leading-relaxed text-ink-600"
          title={product.description}
        >
          {truncate(product.description, 100)}
        </p>

        <div className="pt-0.5">
          <RatingStars
            stars={product.rating?.rate}
            reviews={product.rating?.count}
            size="sm"
          />
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-ink-100 pt-3">
          <div className="min-w-0 flex-1">
            <ProductPrice product={product} />
            {hasFreeShipping(product) && !outOfStock && (
              <span className="mt-0.5 block text-[10px] font-medium leading-none text-ink-400">
                Free shipping
              </span>
            )}
          </div>
          <AddToCartButton
            inCart={inCart}
            outOfStock={outOfStock}
            onClick={onCartClick}
          />
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
