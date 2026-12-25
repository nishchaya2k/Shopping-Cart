/**
 * Fallback data source used when our backend is down or returns a server
 * error. It reads https://fakestoreapi.com and answers the same routes as the
 * backend, in the same shape, so the rest of the app doesn't know the
 * difference:
 *
 *   products              (category, minPrice, maxPrice, q, sort, page, limit, ids)
 *   products/:id
 *   products/:id/related  (limit)
 *   categories
 *
 * FakeStore has no stock, discount or "new" data, so those are filled in with
 * the same rules as Backend/src/seed/seedProducts.js.
 */
import axios from "axios";

const FAKE_STORE_URL = "https://fakestoreapi.com/products";
const DISCOUNT_BUCKETS = [0, 0, 0, 10, 15, 20, 25, 30];
const LOW_STOCK_THRESHOLD = 5;

const getFakeStock = (id) => {
  const bucket = id % 10;
  if (bucket === 0) return 0;
  if (bucket === 1 || bucket === 4) return 3;
  return 20 + ((id * 7) % 30);
};

const getStockStatus = (stock) => {
  if (stock <= 0) return "out_of_stock";
  if (stock <= LOW_STOCK_THRESHOLD) return "low_stock";
  return "in_stock";
};

const convertToProduct = (item) => {
  const discount = DISCOUNT_BUCKETS[item.id % DISCOUNT_BUCKETS.length];
  const stock = getFakeStock(item.id);
  return {
    id: String(item.id),
    title: item.title,
    description: item.description,
    price: item.price,
    compareAtPrice: discount
      ? Number((item.price / (1 - discount / 100)).toFixed(2))
      : null,
    discountPercent: discount,
    category: item.category,
    image: item.image,
    stock,
    stockStatus: getStockStatus(stock),
    rating: {
      rate: item.rating?.rate ?? 0,
      count: item.rating?.count ?? 0,
    },
    isNewArrival: item.id % 7 === 0,
    isActive: true,
  };
};

const SORTERS = {
  featured: (a, b) => Number(a.id) - Number(b.id),
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
  "rating-desc": (a, b) => b.rating.rate - a.rating.rate,
  "name-asc": (a, b) => a.title.localeCompare(b.title),
};

const createNotFoundError = (message) => {
  const error = new Error(message);
  error.status = 404;
  return error;
};

// FakeStore only has ~20 products, so fetch them once and filter in memory
let productsPromise = null;
const getAllProducts = () => {
  if (!productsPromise) {
    productsPromise = axios
      .get(FAKE_STORE_URL)
      .then(({ data }) => data.map(convertToProduct))
      .catch((err) => {
        productsPromise = null; // allow a retry next time
        throw err;
      });
  }
  return productsPromise;
};

const listProducts = (all, params) => {
  const categories = String(params.category ?? "")
    .split(",")
    .map((name) => name.trim().toLowerCase())
    .filter(Boolean);
  const ids = String(params.ids ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);
  const min = params.minPrice !== undefined ? Number(params.minPrice) : null;
  const max = params.maxPrice !== undefined ? Number(params.maxPrice) : null;
  const searchText = String(params.q ?? "")
    .trim()
    .toLowerCase();

  const filtered = all.filter((product) => {
    if (ids.length && !ids.includes(product.id)) return false;
    if (categories.length && !categories.includes(product.category))
      return false;
    if (min !== null && product.price < min) return false;
    if (max !== null && product.price > max) return false;
    if (searchText) {
      const text =
        `${product.title} ${product.description} ${product.category}`.toLowerCase();
      if (!text.includes(searchText)) return false;
    }
    return true;
  });

  const sorter = SORTERS[params.sort] ?? SORTERS.featured;
  const sorted = [...filtered].sort(sorter);

  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(params.limit) || 20));
  const start = (page - 1) * limit;

  return {
    products: sorted.slice(start, start + limit),
    pagination: {
      page,
      limit,
      total: sorted.length,
      totalPages: Math.ceil(sorted.length / limit),
    },
  };
};

const listCategories = (all) => {
  const counts = {};
  all.forEach((product) => {
    counts[product.category] = (counts[product.category] ?? 0) + 1;
  });
  return Object.keys(counts)
    .sort()
    .map((name) => ({ name, count: counts[name] }));
};

/**
 * Answer a backend route from FakeStore data.
 * @param {string} endpoint - e.g. "products", "products/3/related"
 * @param {object} params - query params
 */
export const fetchFromFakeStore = async (endpoint, params = {}) => {
  const all = await getAllProducts();
  const [resource, id, sub] = endpoint.replace(/^\/+/, "").split("/");

  if (resource === "categories") return listCategories(all);

  if (resource === "products") {
    if (!id) return listProducts(all, params);

    const product = all.find((item) => item.id === String(id));
    if (!product) throw createNotFoundError("Product not found");
    if (!sub) return product;

    if (sub === "related") {
      const limit = Math.min(20, Math.max(1, Number(params.limit) || 8));
      return all
        .filter(
          (item) =>
            item.category === product.category && item.id !== product.id,
        )
        .sort(SORTERS["rating-desc"])
        .slice(0, limit);
    }
  }

  throw createNotFoundError(`Route not found: ${endpoint}`);
};
