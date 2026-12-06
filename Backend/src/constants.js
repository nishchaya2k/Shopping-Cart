export const DB_NAME = "ShoppingCart";

// A product with this many units or fewer is shown as "Low Stock"
export const LOW_STOCK_THRESHOLD = 5;

// Sort values must match Frontend/src/config/sortOptions.js
export const PRODUCT_SORT_OPTIONS = {
  featured: { createdAt: 1, _id: 1 },
  "price-asc": { price: 1, _id: 1 },
  "price-desc": { price: -1, _id: 1 },
  "rating-desc": { "rating.rate": -1, _id: 1 },
  "name-asc": { title: 1, _id: 1 },
};

export const DEFAULT_PAGE_LIMIT = 20;
export const MAX_PAGE_LIMIT = 100;

// Cart pricing (same numbers the Cart page showed before)
export const FREE_SHIPPING_THRESHOLD = 50;
export const SHIPPING_FEE = 5.99;
export const TAX_RATE = 0.08;
export const MAX_QUANTITY_PER_ITEM = 10;
