import React, { useEffect } from "react";
import { Link, useParams } from "react-router-dom";

import Navbar from "../components/Header/Navbar";
import RelatedProducts from "../components/Product/RelatedProducts";
import ProductDetailSkeleton from "../components/ProductDetail/ProductDetailSkeleton";
import ProductGallery from "../components/ProductDetail/ProductGallery";
import ProductInfo from "../components/ProductDetail/ProductInfo";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import EmptyState from "../components/ui/EmptyState";
import useFetch from "../hooks/useFetch";
import { getProduct } from "../services/productApi";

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
