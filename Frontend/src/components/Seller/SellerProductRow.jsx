import React from "react";
import { Link } from "react-router-dom";
import { FiEdit2, FiTrash2 } from "react-icons/fi";

import ProductLine from "../Product/ProductLine";
import Button from "../ui/Button";
import { formatCurrency } from "../../utils/format";

/** One of the seller's products, with Edit and Delete buttons. */
const SellerProductRow = ({ product, onDelete }) => (
  <ProductLine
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
  </ProductLine>
);

export default SellerProductRow;
