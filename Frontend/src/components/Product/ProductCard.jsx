import React from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";

import ProductBadges from "./ProductBadges";
import { AddToCartButton, QuickAddButton } from "./AddToCartButtons";
import ProductCardImage from "./ProductCardImage";
import ProductPrice from "./ProductPrice";
import RatingStars from "./RatingStars";
import StockLabel from "./StockLabel";
import WishlistButton from "../Wishlist/WishlistButton";
import useProductActions from "../../hooks/useProductActions";
import { hasFreeShipping } from "../../utils/cartTotals";
import { joinClassNames } from "../../utils/joinClassNames";
import { formatCategoryLabel, truncate } from "../../utils/formatters";
import { isOutOfStock } from "../../utils/productHelpers";

/**
 * Product card — layout is flex column with `mt-auto` footer so every card
 * aligns price + CTA on the same baseline in the grid. The whole card opens
 * the product; its buttons stop the click from reaching the card.
 */
const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const { inCart, outOfStock, toggleCart, inWishlist, toggleWishlist } =
    useProductActions(product);

  const openProduct = () => navigate(`/products/${product.id}`);

  const onKeyDown = (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openProduct();
    }
  };

  const onCartClick = (event) => {
    event.stopPropagation();
    toggleCart();
  };

  const onWishlistClick = (event) => {
    event.stopPropagation();
    toggleWishlist();
    toast(inWishlist ? "Removed from wishlist" : "Added to wishlist", {
      icon: inWishlist ? "💔" : "❤️",
    });
  };

  const cartButtonProps = { inCart, outOfStock, onClick: onCartClick };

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
          <QuickAddButton {...cartButtonProps} />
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
            {hasFreeShipping(product) && !isOutOfStock(product) && (
              <span className="mt-0.5 block text-[10px] font-medium leading-none text-ink-400">
                Free shipping
              </span>
            )}
          </div>
          <AddToCartButton {...cartButtonProps} />
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
