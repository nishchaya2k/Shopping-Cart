import mongoose from "mongoose";
import { Cart } from "../models/cart.model.js";
import { Order } from "../models/order.model.js";
import { Product } from "../models/product.model.js";
import { ApiError } from "../utils/ApiError.js";
import { buildCartView } from "../utils/cartView.js";
import { searchProducts } from "../utils/productSearch.js";
import {
  MAX_QUANTITY_PER_ITEM,
  ORDER_STATUSES,
  PRODUCT_SORT_OPTIONS,
} from "../constants.js";
import {
  MAX_COMPARE_PRODUCTS,
  MAX_ORDERS_LISTED,
  MAX_SEARCH_RESULTS,
} from "./config.js";

/**
 * What the assistant can do. Every tool runs as the signed-in buyer
 * (ctx.user) and only reads data, except propose_add_to_cart, which only
 * asks the buyer: the browser adds the item after they press "Add".
 *
 * Each run() returns { output, display }:
 * - output goes back to the AI model (kept short, plain data)
 * - display, if set, is sent to the browser to draw cards
 */

const shortId = (id) => `#${String(id).slice(-8).toUpperCase()}`;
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

const orderForModel = (order) => ({
  orderId: order.id,
  orderNumber: shortId(order.id),
  placedOn: order.createdAt?.toISOString().slice(0, 10),
  status: order.status,
  total: order.totals?.total,
  itemCount: order.totals?.itemCount,
  items: order.items.map((item) => ({
    productId: String(item.product),
    title: item.title,
    quantity: item.quantity,
    price: item.price,
    status: item.status,
    shippedOn: item.shippedAt?.toISOString().slice(0, 10) ?? null,
    deliveredOn: item.deliveredAt?.toISOString().slice(0, 10) ?? null,
  })),
});

const findActiveProducts = async (ids) => {
  const valid = ids.filter((id) => mongoose.isValidObjectId(id));
  const products = await Product.find({ _id: { $in: valid }, isActive: true });
  // Keep the order the model asked for
  return valid
    .map((id) => products.find((p) => p.id === String(id)))
    .filter(Boolean);
};

const TOOLS = [
  {
    name: "search_products",
    description:
      "Search the store's products. Use it for any question about what the store sells, to find items from a description, or to look up prices. Leave query empty to browse a category or price range.",
    parameters: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description:
            "Words to look for in the title, description or category, e.g. 'backpack' or 'gold ring'. One or two key words work best.",
        },
        categories: {
          type: "array",
          items: { type: "string" },
          description:
            "Only these categories, exact names from list_categories.",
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
          description: `How many results, 1 to ${MAX_SEARCH_RESULTS}. Default 5`,
        },
      },
    },
    run: async (args) => {
      const limit = Math.min(
        Math.max(parseInt(args.limit, 10) || 5, 1),
        MAX_SEARCH_RESULTS
      );
      const { products, pagination } = await searchProducts({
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
  },
  {
    name: "list_categories",
    description:
      "List the store's product categories with how many products each has.",
    parameters: { type: "object", properties: {} },
    run: async () => {
      const categories = await Product.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: "$category", count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
        { $project: { _id: 0, name: "$_id", count: 1 } },
      ]);
      return { output: { categories } };
    },
  },
  {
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
  },
  {
    name: "view_cart",
    description: "Show what is in the buyer's cart, with totals.",
    parameters: { type: "object", properties: {} },
    run: async (args, ctx) => {
      const cart = await Cart.findOne({ user: ctx.user._id });
      const view = cart
        ? await buildCartView(cart)
        : { items: [], totals: { itemCount: 0, subtotal: 0, total: 0 } };
      return {
        output: {
          items: view.items.map((item) => ({
            productId: item.product.id,
            title: item.product.title,
            quantity: item.quantity,
            price: item.product.price,
            lineTotal: item.lineTotal,
          })),
          totals: view.totals,
        },
        display: { type: "cart", cart: view },
      };
    },
  },
  {
    name: "propose_add_to_cart",
    description:
      "Offer to add a product to the buyer's cart. This does NOT add it: the buyer sees an Add button and decides. Use it only when the buyer asks to add or buy something, once per product.",
    parameters: {
      type: "object",
      properties: {
        productId: { type: "string" },
        quantity: {
          type: "integer",
          description: `1 to ${MAX_QUANTITY_PER_ITEM}. Default 1`,
        },
      },
      required: ["productId"],
    },
    run: async (args) => {
      const [product] = await findActiveProducts([String(args.productId)]);
      if (!product) {
        return { output: { error: "Product not found" } };
      }
      if (product.stock <= 0) {
        return {
          output: { error: `${product.title} is out of stock` },
        };
      }
      const wanted = Math.max(parseInt(args.quantity, 10) || 1, 1);
      const quantity = Math.min(wanted, product.stock, MAX_QUANTITY_PER_ITEM);
      return {
        output: {
          offered: true,
          title: product.title,
          quantity,
          note:
            quantity < wanted
              ? `Only ${quantity} can be added (stock or per-item limit).`
              : "The buyer now sees an Add to cart button. It is not in the cart until they press it.",
        },
        display: { type: "proposal", product, quantity },
      };
    },
  },
  {
    name: "list_my_orders",
    description:
      "The buyer's orders, newest first, with each item's shipping status (placed, shipped, delivered, cancelled). Use it for any question about orders, deliveries or past purchases.",
    parameters: {
      type: "object",
      properties: {
        status: {
          type: "string",
          enum: ORDER_STATUSES,
          description: "Only orders with this status",
        },
        limit: {
          type: "integer",
          description: `1 to ${MAX_ORDERS_LISTED}. Default 5`,
        },
      },
    },
    run: async (args, ctx) => {
      const limit = Math.min(
        Math.max(parseInt(args.limit, 10) || 5, 1),
        MAX_ORDERS_LISTED
      );
      const filter = { user: ctx.user._id };
      if (ORDER_STATUSES.includes(args.status)) filter.status = args.status;

      const orders = await Order.find(filter)
        .sort({ createdAt: -1 })
        .limit(limit);
      return {
        output: { orders: orders.map(orderForModel) },
        display: orders.length ? { type: "orders", orders } : null,
      };
    },
  },
];

const TOOLS_BY_NAME = Object.fromEntries(TOOLS.map((t) => [t.name, t]));

// Tool list for the provider (no run functions)
export const toolDefinitions = TOOLS.map(
  ({ name, description, parameters }) => ({ name, description, parameters })
);

/**
 * Runs one tool call for the signed-in buyer. Never throws for a bad call:
 * the error goes back to the model so it can fix it or tell the buyer.
 */
export const runTool = async (name, args, ctx) => {
  const tool = TOOLS_BY_NAME[name];
  if (!tool) return { output: { error: `Unknown tool: ${name}` } };

  try {
    return await tool.run(args && typeof args === "object" ? args : {}, ctx);
  } catch (error) {
    if (error instanceof ApiError && error.statusCode < 500) {
      return { output: { error: error.message } };
    }
    console.error(`Assistant tool ${name} failed:`, error);
    return { output: { error: "This lookup failed. Try again later." } };
  }
};
