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
export const DEFAULT_RELATED_LIMIT = 8;
export const MAX_RELATED_LIMIT = 20;
// Most orders returned by the buyer's and the seller's order lists
export const MAX_ORDERS_PER_LIST = 50;

// Cart pricing (same numbers the Cart page showed before)
export const FREE_SHIPPING_THRESHOLD = 50;
export const SHIPPING_FEE = 5.99;
export const TAX_RATE = 0.08;
export const MAX_QUANTITY_PER_ITEM = 10;

// Cart suggestions: which categories go well together.
// Edit this list to change what the cart suggests.
export const CATEGORY_PAIRS = {
  "women's clothing": ["jewelery"],
  jewelery: ["women's clothing"],
  "men's clothing": ["women's clothing"], // gifts for someone else
  electronics: [],
};
export const DEFAULT_SUGGESTION_LIMIT = 4;
export const MAX_SUGGESTION_LIMIT = 12;

// Seller product images
export const MAX_IMAGE_SIZE_MB = 2;

// Order and order item statuses. An item moves one step at a time along
// ORDER_STATUS_FLOW; "cancelled" is outside the flow.
export const ORDER_STATUSES = ["placed", "shipped", "delivered", "cancelled"];
export const ORDER_STATUS_FLOW = ["placed", "shipped", "delivered"];
