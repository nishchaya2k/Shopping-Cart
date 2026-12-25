import React, { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import { FiPlus } from "react-icons/fi";

import ProductThumbnail from "../Product/ProductThumbnail";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import useCart from "../../hooks/useCart";
import { formatCurrency } from "../../utils/formatters";

/** One suggested product: picture, why it was picked, price and a quick Add. */
const SuggestionCard = ({ product }) => {
  const { add } = useCart();
  const [adding, setAdding] = useState(false);

  const handleAdd = async () => {
    setAdding(true);
    if (await add(product)) toast.success("Added to cart");
    setAdding(false);
  };

  return (
    <div className="flex h-full flex-col gap-3 rounded-xl border border-ink-200/80 bg-white p-4">
      <Link to={`/products/${product.id}`} className="flex items-start gap-3">
        <ProductThumbnail src={product.image} alt={product.title} size="md" />
        <span className="line-clamp-2 text-sm font-medium text-ink-900 hover:underline">
          {product.title}
        </span>
      </Link>

      <Badge tone="brand" size="xs" className="self-start">
        {product.reason}
      </Badge>

      <div className="mt-auto flex items-center justify-between">
        <span className="text-sm font-semibold text-ink-900">
          {formatCurrency(product.price)}
        </span>
        <Button
          variant="secondary"
          size="sm"
          leftIcon={<FiPlus className="h-3.5 w-3.5" />}
          onClick={handleAdd}
          disabled={adding}
        >
          Add
        </Button>
      </div>
    </div>
  );
};

export default SuggestionCard;
