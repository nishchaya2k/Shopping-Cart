import React from "react";
import PageLayout from "./PageLayout";
import Skeleton from "../ui/Skeleton";

/** Shown for a moment while a page's code is downloading. */
const PageLoader = () => (
  <PageLayout>
    <Skeleton className="mb-8 h-9 w-48" />
    <Skeleton className="h-64 w-full" rounded="rounded-2xl" />
  </PageLayout>
);

export default PageLoader;
