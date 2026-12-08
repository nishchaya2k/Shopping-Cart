/**
 * Builds the product data and pictures from catalog.js.
 *
 *   npm run build-catalog
 *
 * Writes:
 *   Backend/src/seed/products.json        (what `npm run seed` loads)
 *   Frontend/public/products/*.svg        (one drawing per type + colour)
 *
 * A product uses its real photo when photoCredits.json has one
 * (see fetchImages.js), otherwise its drawing.
 *
 * Stock, discounts, ratings and "new" flags are made up but fixed
 * (no randomness), so every run gives the same result.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { COLORS, STYLES } from "./catalog.js";
import { drawProduct } from "./shapes.js";
import { slugify } from "./slugify.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(HERE, "products.json");
const IMAGE_DIR = path.join(HERE, "../../../Frontend/public/products");
const CREDITS_FILE = path.join(HERE, "photoCredits.json");

// Real photos downloaded by fetchImages.js (empty until it has run)
const readPhotos = async () => {
  try {
    return JSON.parse(await fs.readFile(CREDITS_FILE, "utf8"));
  } catch {
    return {};
  }
};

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

// The real photo if there is a good one, otherwise the drawing
// "Photo by Jane, CC BY 2.0, via Openverse" (empty for drawings)
const creditFor = (photo) =>
  photo && !photo.rejected
    ? {
        text: `Photo by ${photo.photographer}, ${photo.license}, via ${photo.source}`,
        url: photo.sourceUrl,
      }
    : undefined;

const imageFor = (photo, shape, color) =>
  photo && !photo.rejected
    ? photo.image
    : `/products/${shape}-${slugify(color)}.svg`;

const discountFor = (n) => [0, 0, 0, 10, 0, 20, 0, 15, 0, 30][n % 10];

const buildProduct = (style, color, n, photos) => {
  const slug = `${slugify(style.name)}-${slugify(color)}`;
  const price = style.price;
  const discount = discountFor(n);

  return {
    title: `${style.name} - ${capitalize(color)}`,
    slug,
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
    image: imageFor(photos[slug], style.shape, color),
    imageCredit: creditFor(photos[slug]),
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
  const photos = await readPhotos();
  const products = [];
  const images = new Map(); // file name -> svg

  STYLES.forEach((style) => {
    style.colors.forEach((color) => {
      if (!COLORS[color]) throw new Error(`Unknown colour "${color}"`);
      products.push(buildProduct(style, color, products.length + 1, photos));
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

  const withPhoto = products.filter((p) => p.image.startsWith("/photos/"));
  console.log(
    `Wrote ${products.length} products (${withPhoto.length} with real photos) and ${images.size} drawings`
  );
};

build().catch((error) => {
  console.error("Building the catalog failed:", error);
  process.exitCode = 1;
});
