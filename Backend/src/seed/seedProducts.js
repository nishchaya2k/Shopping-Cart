/**
 * Seeds the products collection.
 *
 *   npm run seed            uses src/seed/products.json (downloads it first if missing)
 *   npm run seed -- --fresh downloads the data again from fakestoreapi.com
 *
 * WARNING: this deletes every existing product before inserting.
 *
 * FakeStore has no stock, discount or "new" data, so those are filled in with
 * the same rules the frontend used to fake them (Frontend/src/utils/productMeta.js),
 * which keeps the UI looking the same.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import connectDB from "../db/index.js";
import { Product } from "../models/product.model.js";

const DATA_FILE = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "products.json"
);
const SOURCE_URL = "https://fakestoreapi.com/products";
const DISCOUNT_BUCKETS = [0, 0, 0, 10, 15, 20, 25, 30];

const slugify = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

const stockFor = (id) => {
  const bucket = id % 10;
  if (bucket === 0) return 0; // Out of Stock
  if (bucket === 1 || bucket === 4) return 3; // Low Stock
  return 20 + ((id * 7) % 30); // In Stock
};

const toProduct = (item) => {
  const discount = DISCOUNT_BUCKETS[item.id % DISCOUNT_BUCKETS.length];
  return {
    title: item.title,
    slug: `${slugify(item.title)}-${item.id}`,
    description: item.description,
    price: item.price,
    compareAtPrice: discount
      ? Number((item.price / (1 - discount / 100)).toFixed(2))
      : null,
    category: item.category,
    image: item.image,
    stock: stockFor(item.id),
    rating: {
      rate: item.rating?.rate ?? 0,
      count: item.rating?.count ?? 0,
    },
    isNewArrival: item.id % 7 === 0,
    isActive: true,
  };
};

const loadProducts = async (fresh) => {
  if (!fresh) {
    try {
      const saved = JSON.parse(await fs.readFile(DATA_FILE, "utf8"));
      console.log(`Using ${saved.length} products from ${DATA_FILE}`);
      return saved;
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
  }

  console.log(`Downloading products from ${SOURCE_URL} ...`);
  const response = await fetch(SOURCE_URL);
  if (!response.ok) {
    throw new Error(`Download failed with status ${response.status}`);
  }
  const products = (await response.json()).map(toProduct);
  await fs.writeFile(DATA_FILE, `${JSON.stringify(products, null, 2)}\n`);
  console.log(`Saved ${products.length} products to ${DATA_FILE}`);
  return products;
};

const seed = async () => {
  const fresh = process.argv.includes("--fresh");
  const products = await loadProducts(fresh);

  await connectDB();
  // Only the store's own products; products added by sellers are kept
  const { deletedCount } = await Product.deleteMany({ seller: null });
  console.log(`Deleted ${deletedCount} existing store products`);

  const inserted = await Product.insertMany(products);
  console.log(`Inserted ${inserted.length} products`);
};

seed()
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
