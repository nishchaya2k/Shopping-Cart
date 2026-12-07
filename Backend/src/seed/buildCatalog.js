/**
 * Builds the product data and pictures from catalog.js.
 *
 *   npm run build-catalog
 *
 * Writes:
 *   Backend/src/seed/products.json        (what `npm run seed` loads)
 *   Frontend/public/products/*.svg        (one picture per type + colour)
 *
 * Stock, discounts, ratings and "new" flags are made up but fixed
 * (no randomness), so every run gives the same result.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { COLORS, STYLES } from "./catalog.js";
import { drawProduct } from "./shapes.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(HERE, "products.json");
const IMAGE_DIR = path.join(HERE, "../../../Frontend/public/products");

const slugify = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const capitalize = (text) =>
  text.replace(/\b\w/g, (letter) => letter.toUpperCase());

// Same input always gives the same "random" number between 0 and 1
const pseudoRandom = (n) => {
  const x = Math.sin(n * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};

const stockFor = (n) => {
  if (n % 13 === 0) return 0; // out of stock
  if (n % 7 === 0) return 3; // low stock
  return 15 + Math.floor(pseudoRandom(n) * 60);
};

const discountFor = (n) => [0, 0, 0, 10, 0, 20, 0, 15, 0, 30][n % 10];

const buildProduct = (style, color, n) => {
  const price = style.price;
  const discount = discountFor(n);

  return {
    title: `${style.name} - ${capitalize(color)}`,
    slug: `${slugify(style.name)}-${slugify(color)}`,
    description: `${style.about} Made from ${style.material} with a ${style.fit} fit. Great for ${style.occasions.join(", ")}.`,
    price,
    compareAtPrice: discount
      ? Number((price / (1 - discount / 100)).toFixed(2))
      : null,
    category: style.category,
    brand: style.brand,
    gender: style.gender,
    color,
    sizes: style.sizes,
    material: style.material,
    occasions: style.occasions,
    tags: style.tags,
    image: `/products/${style.shape}-${slugify(color)}.svg`,
    stock: stockFor(n),
    rating: {
      rate: Number((3.5 + pseudoRandom(n + 1000) * 1.5).toFixed(1)),
      count: 20 + Math.floor(pseudoRandom(n + 2000) * 480),
    },
    isNewArrival: n % 9 === 0,
    isActive: true,
  };
};

const build = async () => {
  const products = [];
  const images = new Map(); // file name -> svg

  STYLES.forEach((style) => {
    style.colors.forEach((color) => {
      if (!COLORS[color]) throw new Error(`Unknown colour "${color}"`);
      products.push(buildProduct(style, color, products.length + 1));
      images.set(
        `${style.shape}-${slugify(color)}.svg`,
        drawProduct(style.shape, COLORS[color])
      );
    });
  });

  await fs.writeFile(DATA_FILE, `${JSON.stringify(products, null, 2)}\n`);

  await fs.rm(IMAGE_DIR, { recursive: true, force: true });
  await fs.mkdir(IMAGE_DIR, { recursive: true });
  for (const [file, svg] of images) {
    await fs.writeFile(path.join(IMAGE_DIR, file), svg);
  }

  console.log(`Wrote ${products.length} products and ${images.size} images`);
};

build().catch((error) => {
  console.error("Building the catalog failed:", error);
  process.exitCode = 1;
});
