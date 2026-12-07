/**
 * Loads src/seed/products.json into the database.
 *
 *   npm run seed
 *
 * WARNING: this deletes every existing product before inserting.
 * To change the products, edit catalog.js and run `npm run build-catalog`.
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

const seed = async () => {
  const products = JSON.parse(await fs.readFile(DATA_FILE, "utf8"));

  await connectDB();
  const { deletedCount } = await Product.deleteMany({});
  console.log(`Deleted ${deletedCount} existing products`);

  const inserted = await Product.insertMany(products);
  console.log(`Inserted ${inserted.length} products`);
};

seed()
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
