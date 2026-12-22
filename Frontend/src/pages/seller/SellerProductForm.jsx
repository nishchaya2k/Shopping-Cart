import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-hot-toast";

import PageLayout from "../../components/Layout/PageLayout";
import BackLink from "../../components/ui/BackLink";
import Card from "../../components/ui/Card";
import PageTitle from "../../components/ui/PageTitle";
import EmptyState from "../../components/ui/EmptyState";
import Skeleton from "../../components/ui/Skeleton";
import ProductForm from "../../components/Seller/ProductForm";
import useRequireSeller from "../../hooks/useRequireSeller";
import useRequest from "../../hooks/useRequest";
import { getMyProducts, saveProduct } from "../../services/sellerApi";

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
    <PageLayout className="max-w-2xl">
      <BackLink to="/seller">Seller dashboard</BackLink>
      <PageTitle className="mb-6">
        {editing ? "Edit product" : "Add a product"}
      </PageTitle>

      {waiting ? (
        <Skeleton className="h-96 w-full" rounded="rounded-2xl" />
      ) : editing && !product ? (
        <EmptyState
          title="Product not found"
          description="It may have been deleted."
        />
      ) : (
        <Card className="p-6 sm:p-8">
          <ProductForm
            product={product}
            onSubmit={onSubmit}
            submitLabel={editing ? "Save changes" : "Add product"}
          />
        </Card>
      )}
    </PageLayout>
  );
};

export default SellerProductForm;
