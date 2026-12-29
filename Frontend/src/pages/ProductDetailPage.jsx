import React, { useEffect } from "react";
import { Link, useParams } from "react-router-dom";

import Navbar from "../components/Header/Navbar";
import ProductPrice from "../components/Product/ProductPrice";
import RatingStars from "../components/Product/RatingStars";
import RelatedProducts from "../components/Product/RelatedProducts";
import StockLabel from "../components/Product/StockLabel";
import PurchaseActions from "../components/ProductDetail/PurchaseActions";
import ShareButtons from "../components/ProductDetail/ShareButtons";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import EmptyState from "../components/ui/EmptyState";
import Skeleton from "../components/ui/Skeleton";
import useFetch from "../hooks/useFetch";
import { getProduct } from "../services/productApi";
import { formatCategoryLabel } from "../utils/formatters";
import { getDiscountPercent } from "../utils/productHelpers";

/** Placeholder with the same layout as the product page. */
const ProductDetailSkeleton = () => (
  <Card className="grid grid-cols-1 gap-8 p-5 lg:grid-cols-2 lg:gap-12 lg:p-10">
    <Skeleton className="aspect-square w-full" rounded="rounded-xl" />
    <div className="flex flex-col gap-4">
      <Skeleton className="h-3 w-24" />
      <Skeleton className="h-8 w-5/6" />
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-9 w-1/2" />
      <Skeleton className="h-20 w-full" />
      <div className="flex gap-3">
        <Skeleton className="h-12 w-32" rounded="rounded-xl" />
        <Skeleton className="h-12 flex-1" rounded="rounded-xl" />
        <Skeleton className="h-12 w-12" rounded="rounded-xl" />
      </div>
    </div>
  </Card>
);

/** The large product picture with its discount badge. */
const ProductGallery = ({ product }) => {
  const discount = getDiscountPercent(product);
  return (
    <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-gradient-to-b from-ink-50 to-ink-100">
      {discount > 0 && (
        <Badge tone="danger" size="md" className="absolute left-4 top-4">
          −{discount}%
        </Badge>
      )}
      <img
        src={product.image}
        alt={product.title}
        className="max-h-[78%] max-w-[78%] object-contain mix-blend-multiply"
      />
    </div>
  );
};

const InfoRow = ({ label, children }) => (
  <div className="flex items-center gap-2 text-sm">
    <span className="text-2xs font-medium uppercase tracking-wider text-ink-500">
      {label}
    </span>
    <span className="text-ink-700">{children}</span>
  </div>
);

/** Right side of the product page: name, price, description, buy buttons. */
const ProductInfo = ({ product }) => (
  <div className="flex flex-col">
    <span className="text-2xs font-medium uppercase tracking-[0.18em] text-brand-700">
      {formatCategoryLabel(product.category)}
    </span>
    <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">
      {product.title}
    </h1>
    <div className="mt-3 flex items-center gap-3">
      <RatingStars
        stars={product.rating?.rate}
        reviews={product.rating?.count}
        size="md"
      />
      <StockLabel product={product} />
    </div>

    <ProductPrice product={product} size="lg" className="mt-5" />

    <p className="mt-5 text-sm leading-relaxed text-ink-600 sm:text-base">
      {product.description}
    </p>

    <PurchaseActions product={product} />

    <div className="mt-8 grid grid-cols-1 gap-3 border-t border-ink-200 pt-6 sm:grid-cols-2">
      <InfoRow label="Category">
        <span className="capitalize">
          {formatCategoryLabel(product.category)}
        </span>
      </InfoRow>
      <InfoRow label="Share">
        <ShareButtons product={product} />
      </InfoRow>
    </div>
  </div>
);

/** /products/:id  one product, and others like it */
const ProductDetailPage = () => {
  const { id } = useParams();
  const {
    data: product,
    loading,
    error,
  } = useFetch(() => getProduct(id), [id]);

  useEffect(() => {
    window.scroll(0, 0);
  }, [id]);

  return (
    <>
      <Navbar />
      <main className="container-page py-6 lg:py-12">
        {error ? (
          <EmptyState title="Product not found" description={error}>
            <Link to="/">
              <Button variant="brand" size="md">
                Back to products
              </Button>
            </Link>
          </EmptyState>
        ) : loading || !product ? (
          <ProductDetailSkeleton />
        ) : (
          <>
            <Card className="grid grid-cols-1 gap-8 p-5 lg:grid-cols-2 lg:gap-12 lg:p-10">
              <ProductGallery product={product} />
              <ProductInfo product={product} />
            </Card>
            <RelatedProducts productId={product.id} />
          </>
        )}
      </main>
    </>
  );
};

export default ProductDetailPage;
