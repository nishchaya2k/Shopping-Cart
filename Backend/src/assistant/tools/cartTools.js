import { MAX_QUANTITY_PER_ITEM } from "../../constants.js";
import { findCartView } from "../../services/cart.service.js";
import { findActiveProducts } from "./shared.js";

const EMPTY_CART = {
  items: [],
  totals: { itemCount: 0, subtotal: 0, total: 0 },
};

export const viewCart = {
  name: "view_cart",
  description: "Show what is in the buyer's cart, with totals.",
  parameters: { type: "object", properties: {} },
  run: async (args, ctx) => {
    const view = (await findCartView(ctx.user._id)) ?? EMPTY_CART;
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
};

export const proposeAddToCart = {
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
};
