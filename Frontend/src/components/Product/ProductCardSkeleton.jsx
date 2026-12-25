import React from "react";
import Skeleton from "../ui/Skeleton";

/**
 * Single skeleton card whose silhouette matches the real ProductCard
 * (aspect-[4/5] image area + padded body). Render N of these inside the
 * same grid the products live in for a seamless loading state.
 */
const ProductCardSkeleton = () => (
  <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-ink-200/70 bg-white shadow-card">
    <Skeleton className="aspect-[4/5] w-full shrink-0" rounded="rounded-none" />
    <div className="flex flex-1 flex-col gap-2 px-4 pb-4 pt-3">
      <div className="flex items-center justify-between gap-2">
        <Skeleton className="h-3 w-14" />
        <Skeleton className="h-3 w-16" />
      </div>
      <Skeleton className="h-4 w-full max-w-[92%]" />
      <Skeleton className="h-4 w-3/5" />
      <div className="flex gap-1 pt-0.5">
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-3 w-3" rounded="rounded-sm" />
        ))}
      </div>
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-ink-100 pt-3">
        <Skeleton className="h-5 w-20" />
        <Skeleton className="h-9 w-[4.5rem]" rounded="rounded-lg" />
      </div>
    </div>
  </div>
);

export default ProductCardSkeleton;
