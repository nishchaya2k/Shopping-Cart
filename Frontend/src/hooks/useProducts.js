import { useCallback, useEffect, useMemo, useState } from "react";
import { DEFAULT_SORT } from "../config/sortOptions";
import { PRICE_RANGE } from "../config/priceRange";
import useFetch from "./useFetch";
import useDebouncedValue from "./useDebouncedValue";

const DEFAULT_PRICE_RANGE = [PRICE_RANGE.min, PRICE_RANGE.max];
export const PAGE_SIZE = 20;

const arePriceRangesDefault = (range) =>
  range[0] === PRICE_RANGE.min && range[1] === PRICE_RANGE.max;

/**
 * Holds the product list filters and fetches the matching page from
 * GET /products. Filtering, sorting, search and paging all happen on the
 * server; search is debounced so typing doesn't fire a request per key.
 */
const useProducts = () => {
  const [categories, setCategories] = useState([]);
  const [priceRange, setPriceRange] = useState(DEFAULT_PRICE_RANGE);
  const [sort, setSort] = useState(DEFAULT_SORT);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const debouncedQuery = useDebouncedValue(query.trim(), 300);
  // Price slider fires on every drag step, so debounce it too
  const debouncedPrice = useDebouncedValue(priceRange, 300);
  const priceIsDefault = arePriceRangesDefault(debouncedPrice);

  // Any filter change goes back to page 1
  useEffect(() => {
    setPage(1);
  }, [categories, debouncedPrice, sort, debouncedQuery]);

  const params = useMemo(
    () => ({
      category: categories.join(","),
      minPrice: priceIsDefault ? undefined : debouncedPrice[0],
      maxPrice: priceIsDefault ? undefined : debouncedPrice[1],
      q: debouncedQuery,
      sort: sort?.value,
      page,
      limit: PAGE_SIZE,
    }),
    [categories, debouncedPrice, priceIsDefault, debouncedQuery, sort, page],
  );

  const { data, loading, error } = useFetch("products", params);

  const toggleCategory = useCallback((value) => {
    setCategories((prev) =>
      prev.includes(value) ? prev.filter((c) => c !== value) : [...prev, value],
    );
  }, []);

  const removeCategory = useCallback((value) => {
    setCategories((prev) => prev.filter((c) => c !== value));
  }, []);

  const resetPriceRange = useCallback(() => {
    setPriceRange(DEFAULT_PRICE_RANGE);
  }, []);

  const resetAll = useCallback(() => {
    setCategories([]);
    setPriceRange(DEFAULT_PRICE_RANGE);
    setSort(DEFAULT_SORT);
    setQuery("");
  }, []);

  const activeFilterCount =
    categories.length +
    (arePriceRangesDefault(priceRange) ? 0 : 1) +
    (sort?.value && sort.value !== DEFAULT_SORT.value ? 1 : 0) +
    (query.trim().length > 0 ? 1 : 0);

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
      setCategories,
      toggleCategory,
      removeCategory,
      setPriceRange,
      resetPriceRange,
      setSort,
      setQuery,
      resetAll,
      setPage,
    },
  };
};

export default useProducts;
