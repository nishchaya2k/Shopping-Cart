import { ApiError } from "../../utils/ApiError.js";
import { proposeAddToCart, viewCart } from "./cartTools.js";
import { listMyOrders } from "./orderTools.js";
import { getProducts, listCategories, searchProducts } from "./productTools.js";

/**
 * What the assistant can do. Every tool runs as the signed-in buyer
 * (ctx.user) and only reads data, except propose_add_to_cart, which only
 * asks the buyer: the browser adds the item after they press "Add".
 *
 * Each run() returns { output, display }:
 * - output goes back to the AI model (kept short, plain data)
 * - display, if set, is sent to the browser to draw cards
 */
const TOOLS = [
  searchProducts,
  listCategories,
  getProducts,
  viewCart,
  proposeAddToCart,
  listMyOrders,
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
