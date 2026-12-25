import React from "react";
import Skeleton from "./Skeleton";

/** A few stacked placeholder cards, shown while a list loads. */
const SkeletonList = ({ count = 3, itemClassName = "h-32" }) => (
  <div className="flex flex-col gap-4">
    {Array.from({ length: count }, (_, index) => (
      <Skeleton
        key={index}
        className={`${itemClassName} w-full`}
        rounded="rounded-2xl"
      />
    ))}
  </div>
);

export default SkeletonList;
