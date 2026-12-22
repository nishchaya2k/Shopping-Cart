import React from "react";
import { Link } from "react-router-dom";
import { FiBox, FiPlus } from "react-icons/fi";

import DashboardSection from "./DashboardSection";
import SellerProductRow from "./SellerProductRow";
import ProductLineList from "../Product/ProductLineList";
import AsyncContent from "../ui/AsyncContent";
import Button from "../ui/Button";
import EmptyState from "../ui/EmptyState";
import Skeleton from "../ui/Skeleton";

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
          <ProductLineList>
            {products.map((product) => (
              <SellerProductRow
                key={product.id}
                product={product}
                onDelete={onDelete}
              />
            ))}
          </ProductLineList>
        )
      }
    </AsyncContent>
  </DashboardSection>
);

export default SellerProducts;
