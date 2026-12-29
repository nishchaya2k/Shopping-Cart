import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import { FiHeart } from "react-icons/fi";

import PageLayout from "../components/Layout/PageLayout";
import ProductRow from "../components/Product/ProductRow";
import ProductRowList from "../components/Product/ProductRowList";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import EmptyState from "../components/ui/EmptyState";
import IconButton from "../components/ui/IconButton";
import PageTitle from "../components/ui/PageTitle";
import useCart from "../hooks/useCart";
import useFetch from "../hooks/useFetch";
import useWishlist from "../hooks/useWishlist";
import { getProducts } from "../services/productApi";
import { formatCount, formatCurrency } from "../utils/formatters";

/** One saved product on the Wishlist page. */
const WishlistItem = ({ product }) => {
  const cart = useCart();
  const wishlist = useWishlist();

  const removeFromWishlist = () => {
    wishlist.toggle(product.id);
    toast.success("Removed from wishlist");
  };

  const addToCart = async () => {
    if (await cart.add(product)) toast.success("Added to cart");
  };

  const addButton = (
    <Button variant="secondary" size="sm" onClick={addToCart}>
      Add to cart
    </Button>
  );

  return (
    <ProductRow
      product={product}
      actions={
        <>
          <span className="text-base font-semibold tabular-nums text-ink-900 sm:text-lg">
            {formatCurrency(product.price)}
          </span>
          <div className="hidden sm:block">{addButton}</div>
          <IconButton
            variant="outline"
            size="sm"
            aria-label={`Remove ${product.title} from wishlist`}
            onClick={removeFromWishlist}
          >
            <FiHeart className="h-4 w-4 fill-red-500 text-red-500" />
          </IconButton>
        </>
      }
    >
      {/* On phones the button sits under the title instead */}
      <div className="mt-1 sm:hidden">{addButton}</div>
    </ProductRow>
  );
};

const LoadingRows = () => (
  <div className="space-y-4">
    {[1, 2, 3].map((row) => (
      <div
        key={row}
        className="h-28 animate-pulse rounded-2xl bg-ink-100 sm:h-32"
      />
    ))}
  </div>
);

const WishlistSummary = () => (
  <Card
    as="aside"
    aria-label="Wishlist summary"
    className="h-fit p-6 lg:sticky lg:top-24"
  >
    <h2 className="text-base font-semibold tracking-tight text-ink-900">
      Summary
    </h2>
    <p className="mt-3 text-sm text-ink-600">
      Items here are saved for later. Add them to your cart whenever you are
      ready to buy.
    </p>
    <Link to="/cart" className="mt-6 block">
      <Button variant="brand" size="md" fullWidth>
        View cart
      </Button>
    </Link>
    <Link to="/" className="mt-3 block">
      <Button variant="secondary" size="md" fullWidth>
        Continue shopping
      </Button>
    </Link>
  </Card>
);

const getCountText = (loading, count, missing) => {
  if (loading) return "Loading saved items…";
  const hidden = missing > 0 ? ` ${missing} can't be shown right now.` : "";
  if (count === 0) return hidden.trim() || "No saved items yet.";
  return `${formatCount(count, "saved item")}.${hidden}`;
};

/**
 * Saved products, or an empty state. Redux only keeps the product ids, so
 * the products themselves are loaded from the API in one request.
 */
const WishlistPage = () => {
  const { ids, clear } = useWishlist();
  const { data, loading, error } = useFetch(
    ids.length ? () => getProducts({ ids: ids.join(","), limit: 100 }) : null,
    [ids],
  );

  // Keep the order the user saved them in
  const products = useMemo(() => {
    const byId = new Map(
      (data?.products ?? []).map((product) => [product.id, product]),
    );
    return ids.map((id) => byId.get(id)).filter(Boolean);
  }, [data, ids]);
  const count = products.length;
  const missing = ids.length - count; // e.g. no longer sold

  return (
    <PageLayout>
      <header className="mb-8 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <PageTitle>Wishlist</PageTitle>
          <p className="text-sm text-ink-500">
            {getCountText(loading, count, missing)}
          </p>
        </div>
        {ids.length > 0 && !loading && (
          <Button variant="ghost" size="sm" onClick={clear}>
            Clear wishlist
          </Button>
        )}
      </header>

      {loading ? (
        <LoadingRows />
      ) : count > 0 ? (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <ProductRowList label="Wishlist items" className="lg:col-span-2">
            {products.map((product) => (
              <WishlistItem key={product.id} product={product} />
            ))}
          </ProductRowList>
          <WishlistSummary />
        </div>
      ) : error ? (
        <EmptyState title="Couldn't load your wishlist" description={error} />
      ) : (
        <EmptyState
          title="Your wishlist is empty"
          description="Tap the heart on a product to save it here. You can open this list anytime from the header."
          icon={<FiHeart className="h-5 w-5" />}
        >
          <Link to="/">
            <Button variant="brand" size="md">
              Browse products
            </Button>
          </Link>
        </EmptyState>
      )}
    </PageLayout>
  );
};

export default WishlistPage;
