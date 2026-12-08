/**
 * The "brain" behind cart suggestions. No AI service: just a few
 * clear rules that give every product points, best score first.
 *
 *   Often bought together  +3 for each past order that had it with a cart item
 *   Goes well with ...     +2 if its category pairs with a cart category
 *   More ...               +1 if it is in the same category as a cart item
 *   In your price range    +2 if its price is within half to 1.5x the cart's average
 *   (much pricier)         -1 if it costs over 3x the cart's average
 *   Rating                 +0 to +1 for well-rated products (tie breaker)
 *
 * The first rule that matched becomes the reason shown to the shopper.
 */
import { CATEGORY_PAIRS } from "../constants.js";

export const scoreProduct = (
  product,
  { cartCategories, averagePrice, boughtWith }
) => {
  let score = 0;
  const reasons = [];

  const timesBoughtWith = boughtWith.get(String(product._id)) ?? 0;
  if (timesBoughtWith > 0) {
    score += 3 * Math.min(timesBoughtWith, 3);
    reasons.push("Often bought together");
  }

  // The cart category this product goes well with, e.g. "women's clothing"
  const pairedWith = cartCategories.find((category) =>
    (CATEGORY_PAIRS[category] ?? []).includes(product.category)
  );
  const sameAsCart = cartCategories.includes(product.category);

  if (pairedWith) {
    score += 2;
    reasons.push(`Goes well with your ${pairedWith}`);
  }
  if (sameAsCart) {
    score += 1;
    reasons.push(`More ${product.category}`);
  }

  const closeInPrice =
    product.price >= averagePrice * 0.5 && product.price <= averagePrice * 1.5;
  if (closeInPrice) {
    score += 2;
    reasons.push("In your price range");
  }

  if (product.price > averagePrice * 3) score -= 1; // much pricier than the cart

  score += (product.rating?.rate ?? 0) / 5;

  return { score, reason: reasons[0] ?? "Popular pick" };
};

/** Best `limit` products for a cart, each with the reason it was picked. */
export const pickSuggestions = (
  candidates,
  cartProducts,
  boughtWith,
  limit
) => {
  const cartCategories = [...new Set(cartProducts.map((p) => p.category))];
  const averagePrice =
    cartProducts.reduce((sum, p) => sum + p.price, 0) / cartProducts.length;

  return candidates
    .map((product) => ({
      product,
      ...scoreProduct(product, { cartCategories, averagePrice, boughtWith }),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ product, reason }) => ({ ...product.toJSON(), reason }));
};
