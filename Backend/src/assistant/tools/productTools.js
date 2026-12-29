import { PRODUCT_SORT_OPTIONS } from "../../constants.js";
import {
  listCategories as findCategories,
  searchProducts as findProducts,
} from "../../services/product.service.js";
import { MAX_COMPARE_PRODUCTS, MAX_SEARCH_RESULTS } from "../config.js";
import { clampLimit, DEFAULT_RESULTS, findActiveProducts } from "./shared.js";

const clip = (text = "", max) =>
  text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;

// What the model sees about a product
const productForModel = (product, { full = false } = {}) => ({
  productId: product.id,
  title: product.title,
  category: product.category,
  price: product.price,
  compareAtPrice: product.compareAtPrice ?? null,
  discountPercent: product.discountPercent || 0,
  rating: product.rating?.rate ?? 0,
  ratingCount: product.rating?.count ?? 0,
  stockStatus: product.stockStatus,
  inStock: product.stock,
  description: clip(product.description, full ? 1500 : 240),
});

export const searchProducts = {
  name: "search_products",
  description:
    "Search the store's products. Use it for any question about what the store sells, to find items from a description, or to look up prices. Leave query empty to browse a category or price range.",
  parameters: {
    type: "object",
    properties: {
      query: {
        type: "string",
        description:
          "Words to look for in the title, description or category, e.g. 'backpack' or 'gold ring'. One or two key words work best. Category names work too, so there is no need to call list_categories first.",
      },
      categories: {
        type: "array",
        items: { type: "string" },
        description: "Only these categories, exact names from list_categories.",
      },
      minPrice: { type: "number", description: "Lowest price in USD" },
      maxPrice: { type: "number", description: "Highest price in USD" },
      sort: {
        type: "string",
        enum: Object.keys(PRODUCT_SORT_OPTIONS),
        description: "Order of the results. Default: featured",
      },
      limit: {
        type: "integer",
        description: `How many results, 1 to ${MAX_SEARCH_RESULTS}. Default ${DEFAULT_RESULTS}`,
      },
    },
  },
  run: async (args) => {
    const limit = clampLimit(args.limit, MAX_SEARCH_RESULTS);
    const { products, pagination } = await findProducts({
      q: args.query,
      category: Array.isArray(args.categories)
        ? args.categories.join(",")
        : args.categories,
      minPrice: args.minPrice,
      maxPrice: args.maxPrice,
      sort: args.sort || "featured",
      limit,
    });
    return {
      output: {
        totalMatches: pagination.total,
        products: products.map((p) => productForModel(p)),
      },
      display: products.length ? { type: "products", products } : null,
    };
  },
};

export const listCategories = {
  name: "list_categories",
  description:
    "List the store's product categories with how many products each has.",
  parameters: { type: "object", properties: {} },
  run: async () => {
    const categories = await findCategories();
    return { output: { categories } };
  },
};

export const getProducts = {
  name: "get_products",
  description: `Full details of up to ${MAX_COMPARE_PRODUCTS} products by productId, e.g. to answer a question about one product or to compare several. Use productIds from earlier results only.`,
  parameters: {
    type: "object",
    properties: {
      productIds: {
        type: "array",
        items: { type: "string" },
        description: `1 to ${MAX_COMPARE_PRODUCTS} productIds`,
      },
    },
    required: ["productIds"],
  },
  run: async (args) => {
    const ids = (Array.isArray(args.productIds) ? args.productIds : [])
      .map(String)
      .slice(0, MAX_COMPARE_PRODUCTS);
    const products = await findActiveProducts(ids);
    const missing = ids.length - products.length;
    return {
      output: {
        products: products.map((p) => productForModel(p, { full: true })),
        ...(missing ? { notFound: missing } : {}),
      },
      display: products.length ? { type: "products", products } : null,
    };
  },
};
