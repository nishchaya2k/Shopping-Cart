import { useMemo } from "react";
import useFetch from "./useFetch";
import { formatCategoryLabel } from "../utils/format";

/**
 * Categories from the API, shaped for the filter UI:
 * [{ id, label, value, count }]
 */
const useCategories = () => {
  const { data, loading, error } = useFetch("categories");

  const categories = useMemo(
    () =>
      (data ?? []).map((c) => ({
        id: c.name.replace(/[^a-z0-9]+/gi, "-"),
        label: formatCategoryLabel(c.name),
        value: c.name,
        count: c.count,
      })),
    [data],
  );

  return { categories, loading, error };
};

export default useCategories;
