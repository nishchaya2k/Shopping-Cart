import React from "react";
import Card from "../ui/Card";
import Skeleton from "../ui/Skeleton";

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

export default ProductDetailSkeleton;
