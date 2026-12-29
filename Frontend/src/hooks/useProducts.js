import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import useFetch from "./useFetch";
import { getProducts } from "../services/productApi";
import { DEFAULT_PRICE_RANGE, isDefaultPriceRange } from "../config/priceRange";
import { DEFAULT_SORT } from "../config/sortOptions";

/** Returns `value` once it has stopped changing for `delay` ms. */
const useDebounce = (value, delay = 300) => {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
};

const PAGE_SIZE = 20;

/**
 * Holds the product list filters and fetches the matching page from
 * GET /products. Filtering, sorting, search and paging all happen on the
 * server. The search text comes from the URL (/?q=), see useSearch.
 */
const useProducts = () => {
  const [categories, setCategories] = useState([]);
  const [priceRange, setPriceRange] = useState(DEFAULT_PRICE_RANGE);
  const [sort, setSort] = useState(DEFAULT_SORT);
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q") ?? "";
  const [page, setPage] = useState(1);

  // Price slider fires on every drag step, so debounce it too
  const debouncedPrice = useDebounce(priceRange, 300);
  const priceIsDefault = isDefaultPriceRange(debouncedPrice);

  // Any filter change goes back to page 1
  useEffect(() => {
    setPage(1);
  }, [categories, debouncedPrice, sort, query]);

  const params = useMemo(
    () => ({
      category: categories.join(","),
      minPrice: priceIsDefault ? undefined : debouncedPrice[0],
      maxPrice: priceIsDefault ? undefined : debouncedPrice[1],
      q: query,
      sort: sort?.value,
      page,
      limit: PAGE_SIZE,
    }),
    [categories, debouncedPrice, priceIsDefault, query, sort, page],
  );

  const { data, loading, error } = useFetch(
    () => getProducts(params),
    [params],
  );

  const toggleCategory = useCallback((value) => {
    setCategories((prev) =>
      prev.includes(value)
        ? prev.filter((category) => category !== value)
        : [...prev, value],
    );
  }, []);

  const removeCategory = useCallback((value) => {
    setCategories((prev) => prev.filter((category) => category !== value));
  }, []);

  const resetPriceRange = useCallback(() => {
    setPriceRange(DEFAULT_PRICE_RANGE);
  }, []);

  const clearQuery = useCallback(() => {
    setSearchParams({}, { replace: true });
  }, [setSearchParams]);

  const resetAll = useCallback(() => {
    setCategories([]);
    setPriceRange(DEFAULT_PRICE_RANGE);
    setSort(DEFAULT_SORT);
    clearQuery();
  }, [clearQuery]);

  const activeFilterCount =
    categories.length +
    (isDefaultPriceRange(priceRange) ? 0 : 1) +
    (sort?.value && sort.value !== DEFAULT_SORT.value ? 1 : 0) +
    (query ? 1 : 0);

  const pagination = data?.pagination ?? {
    page,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 0,
  };

  return {
    products: data?.products ?? [],
    loading,
    error,
    visibleCount: pagination.total,
    pagination,
    activeFilterCount,
    filters: {
      categories,
      priceRange,
      sort,
      query,
    },
    actions: {
      toggleCategory,
      removeCategory,
      setPriceRange,
      resetPriceRange,
      setSort,
      clearQuery,
      resetAll,
      setPage,
    },
  };
};

export default useProducts;
