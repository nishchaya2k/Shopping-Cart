import { useMemo } from "react";
import useFetch from "./useFetch";
import { getCategories } from "../services/productApi";
import { formatCategoryLabel } from "../utils/formatters";

/**
 * Categories from the API, shaped for the filter UI:
 * [{ id, label, value, count }]
 */
const useCategories = () => {
  const { data, loading, error } = useFetch(getCategories, []);

  const categories = useMemo(
    () =>
      (data ?? []).map((category) => ({
        id: category.name.replace(/[^a-z0-9]+/gi, "-"),
        label: formatCategoryLabel(category.name),
        value: category.name,
        count: category.count,
      })),
    [data],
  );

  return { categories, loading, error };
};

export default useCategories;
