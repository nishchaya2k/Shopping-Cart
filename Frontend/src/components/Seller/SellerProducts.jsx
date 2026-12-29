import React from "react";
import { Link } from "react-router-dom";
import { FiBox, FiEdit2, FiPlus, FiTrash2 } from "react-icons/fi";

import DashboardSection from "./DashboardSection";
import ProductRow from "../Product/ProductRow";
import ProductRowList from "../Product/ProductRowList";
import AsyncContent from "../ui/AsyncContent";
import Button from "../ui/Button";
import EmptyState from "../ui/EmptyState";
import Skeleton from "../ui/Skeleton";
import { formatCurrency } from "../../utils/formatters";

/** One of the seller's products, with Edit and Delete buttons. */
const SellerProductRow = ({ product, onDelete }) => (
  <ProductRow
    product={product}
    actions={
      <>
        <Link to={`/seller/products/${product.id}/edit`}>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<FiEdit2 className="h-3.5 w-3.5" />}
          >
            Edit
          </Button>
        </Link>
        <Button
          variant="ghost"
          size="sm"
          leftIcon={<FiTrash2 className="h-3.5 w-3.5" />}
          onClick={() => onDelete(product)}
          aria-label={`Delete ${product.title}`}
        >
          Delete
        </Button>
      </>
    }
  >
    <p className="text-sm text-ink-700">
      <span className="font-semibold text-ink-900">
        {formatCurrency(product.price)}
      </span>
      {" · "}
      {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
    </p>
  </ProductRow>
);

const AddProductButton = () => (
  <Link to="/seller/products/new">
    <Button variant="brand" leftIcon={<FiPlus className="h-4 w-4" />}>
      Add product
    </Button>
  </Link>
);

/** Dashboard section: the seller's products, with Edit and Delete. */
const SellerProducts = ({ request, onDelete }) => (
  <DashboardSection
    id="my-products"
    title="Your products"
    action={request.data?.length > 0 && <AddProductButton />}
  >
    <AsyncContent
      request={request}
      skeleton={<Skeleton className="h-40 w-full" rounded="rounded-2xl" />}
      errorTitle="Couldn't load your products"
    >
      {(products) =>
        products.length === 0 ? (
          <EmptyState
            title="No products yet"
            description="Add your first product and it will show up in the shop."
            icon={<FiBox className="h-5 w-5" />}
          >
            <AddProductButton />
          </EmptyState>
        ) : (
          <ProductRowList>
            {products.map((product) => (
              <SellerProductRow
                key={product.id}
                product={product}
                onDelete={onDelete}
              />
            ))}
          </ProductRowList>
        )
      }
    </AsyncContent>
  </DashboardSection>
);

export default SellerProducts;
