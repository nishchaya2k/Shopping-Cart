import React from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-hot-toast";
import { FiArrowLeft } from "react-icons/fi";

import Navbar from "../../components/Header/Navbar";
import EmptyState from "../../components/Body/EmptyState";
import Skeleton from "../../components/ui/Skeleton";
import ProductForm from "../../components/Seller/ProductForm";
import useRequireSeller from "../../hooks/useRequireSeller";
import useRequest from "../../hooks/useRequest";
import { getMyProducts, saveProduct } from "../../utils/sellerApi";

/**
 * /seller/products/new             add a product
 * /seller/products/:productId/edit edit one of my products
 */
const SellerProductForm = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { seller } = useRequireSeller();
  const editing = Boolean(productId);

  // When editing, find the product in my list
  const { data: products, loading } = useRequest(
    seller && editing ? getMyProducts : null,
    [seller, editing],
  );
  const product = products?.find((p) => p.id === productId);

  const onSubmit = async (values, imageFile) => {
    await saveProduct(productId, values, imageFile);
    toast.success(editing ? "Product updated" : "Product added");
    navigate("/seller");
  };

  const waiting = !seller || (editing && loading);

  return (
    <>
      <Navbar />
      <main className="container-page max-w-2xl py-8 lg:py-12">
        <Link
          to="/seller"
          className="mb-4 inline-flex items-center gap-1.5 text-sm text-ink-600 hover:text-ink-900"
        >
          <FiArrowLeft className="h-4 w-4" />
          Seller dashboard
        </Link>
        <h1 className="mb-6 text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">
          {editing ? "Edit product" : "Add a product"}
        </h1>

        {waiting ? (
          <Skeleton className="h-96 w-full" rounded="rounded-2xl" />
        ) : editing && !product ? (
          <EmptyState
            title="Product not found"
            description="It may have been deleted."
          />
        ) : (
          <div className="rounded-2xl border border-ink-200/80 bg-white p-6 shadow-card sm:p-8">
            <ProductForm
              product={product}
              onSubmit={onSubmit}
              submitLabel={editing ? "Save changes" : "Add product"}
            />
          </div>
        )}
      </main>
    </>
  );
};

export default SellerProductForm;
