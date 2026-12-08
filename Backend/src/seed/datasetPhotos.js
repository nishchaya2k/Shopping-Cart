/**
 * Gives every product a real photo from the Kaggle dataset
 * "Fashion Product Images (Small)" by Param Aggarwal.
 *
 *   1. Download it from Kaggle and unzip it OUTSIDE this repo,
 *      e.g. ~/datasets/fashion-product-images-small
 *   2. npm run dataset-photos -- ~/datasets/fashion-product-images-small
 *
 * It reads styles.csv (the type, colour and gender of each dataset photo),
 * picks the best match for each of our products, and copies it to
 * Frontend/public/photos/<product-slug>.jpg. Credits go to photoCredits.json.
 * Then it rebuilds products.json (same as npm run build-catalog).
 * The bigger "Fashion Product Images Dataset" works too (same files, sharper photos).
 *
 * Products that already have a photo are kept. Don't like one?
 * In photoCredits.json add  "rejected": true  to its entry and run it again.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { STYLES } from "./catalog.js";
import { slugify } from "./slugify.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CREDITS_FILE = path.join(HERE, "photoCredits.json");
const PHOTO_DIR = path.join(HERE, "../../../Frontend/public/photos");
const DATASET_URL =
  "https://www.kaggle.com/datasets/paramaggarwal/fashion-product-images-small";

// Our drawing shape -> dataset "articleType" values, best first
const TYPES_BY_SHAPE = {
  tshirt: ["Tshirts"],
  polo: ["Tshirts"],
  shirt: ["Shirts"],
  blouse: ["Tops", "Shirts"],
  sweatshirt: ["Sweatshirts", "Sweaters"],
  hoodie: ["Sweatshirts", "Sweaters"],
  jacket: ["Jackets"],
  coat: ["Jackets", "Rain Jacket"],
  jeans: ["Jeans"],
  dress: ["Dresses"],
  sneaker: ["Casual Shoes", "Sports Shoes"],
  boot: ["Boots", "Casual Shoes", "Formal Shoes"],
  sandal: ["Sandals", "Flip Flops", "Flats"],
  heel: ["Heels", "Sandals"],
  tote: ["Handbags"],
  crossbody: ["Handbags", "Clutches"],
  backpack: ["Backpacks"],
  beanie: ["Caps"],
  cap: ["Caps"],
};

// A few styles need a different type than their shape suggests
const TYPES_BY_NAME = [
  [/chino|trouser/i, ["Trousers"]],
  [/running/i, ["Sports Shoes", "Casual Shoes"]],
  [/slide/i, ["Flip Flops", "Sandals"]],
];

// Our colour -> dataset "baseColour" values
const COLOURS = {
  black: ["Black"],
  white: ["White", "Off White"],
  grey: ["Grey", "Grey Melange", "Charcoal"],
  navy: ["Navy Blue"],
  blue: ["Blue"],
  "light blue": ["Blue", "Turquoise Blue", "Teal"],
  red: ["Red"],
  burgundy: ["Maroon", "Burgundy"],
  pink: ["Pink", "Peach"],
  green: ["Green"],
  olive: ["Olive"],
  beige: ["Beige", "Cream", "Off White"],
  brown: ["Brown", "Coffee Brown"],
  tan: ["Tan", "Khaki", "Brown"],
  yellow: ["Yellow", "Mustard"],
  purple: ["Purple", "Lavender"],
};

const GENDERS = {
  men: ["Men"],
  women: ["Women"],
  unisex: ["Unisex", "Men", "Women"],
};

// styles.csv: id,gender,masterCategory,subCategory,articleType,baseColour,
//             season,year,usage,productDisplayName
// (the name sometimes contains commas, so everything after the 9th comma is the name)
const readDataset = async (folder) => {
  const candidates = [folder, path.join(folder, "myntradataset")];
  for (const dir of candidates) {
    try {
      const csv = await fs.readFile(path.join(dir, "styles.csv"), "utf8");
      const rows = csv
        .split(/\r?\n/)
        .slice(1)
        .filter(Boolean)
        .map((line) => {
          const parts = line.split(",");
          return {
            id: parts[0],
            gender: parts[1],
            articleType: parts[4],
            colour: parts[5],
            name: parts.slice(9).join(",").toLowerCase(),
          };
        });
      return { rows, imageDir: path.join(dir, "images") };
    } catch {
      // try the next folder
    }
  }
  throw new Error(`No styles.csv found in ${folder}. Check the folder path.`);
};

const exists = (file) =>
  fs.access(file).then(
    () => true,
    () => false
  );

// The best unused dataset photo for one product, or null.
// Tries type + colour + gender, then type + colour, then type + gender.
const findMatch = async (style, color, rows, imageDir, usedIds) => {
  const types =
    TYPES_BY_NAME.find(([pattern]) => pattern.test(style.name))?.[1] ??
    TYPES_BY_SHAPE[style.shape];
  const colours = COLOURS[color] ?? [];
  const genders = GENDERS[style.gender] ?? GENDERS.unisex;

  const rules = [
    (r) => colours.includes(r.colour) && genders.includes(r.gender),
    (r) => colours.includes(r.colour),
    (r) => genders.includes(r.gender),
  ];

  // Photos whose name mentions our tags ("polo", "denim"...) come first
  const score = (row) =>
    style.tags.filter((tag) => row.name.includes(tag)).length;

  for (const type of types) {
    for (const rule of rules) {
      const matches = rows
        .filter(
          (r) =>
            r.articleType === type && rule(r) && !usedIds.has(`kaggle-${r.id}`)
        )
        .sort((a, b) => score(b) - score(a) || Number(a.id) - Number(b.id));

      for (const row of matches) {
        if (await exists(path.join(imageDir, `${row.id}.jpg`))) return row;
      }
    }
  }
  return null;
};

const readCredits = async () => {
  try {
    return JSON.parse(await fs.readFile(CREDITS_FILE, "utf8"));
  } catch {
    return {};
  }
};

const saveCredits = (credits) =>
  fs.writeFile(CREDITS_FILE, `${JSON.stringify(credits, null, 2)}\n`);

const run = async () => {
  const folder = process.argv[2];
  if (!folder) {
    throw new Error(
      "Give the dataset folder, e.g. npm run dataset-photos -- ~/datasets/fashion-product-images-small"
    );
  }

  const { rows, imageDir } = await readDataset(path.resolve(folder));
  console.log(`Read ${rows.length} dataset photos from ${imageDir}\n`);

  await fs.mkdir(PHOTO_DIR, { recursive: true });
  const credits = await readCredits();

  // Photos already used or rejected are never picked again
  const usedIds = new Set(
    Object.values(credits).flatMap((c) => [c.photoId, ...(c.rejectedIds ?? [])])
  );
  let copied = 0;
  const wrongColour = [];

  for (const style of STYLES) {
    for (const color of style.colors) {
      const slug = `${slugify(style.name)}-${slugify(color)}`;
      const old = credits[slug];
      if (old && !old.rejected) continue; // already has a good photo

      const row = await findMatch(style, color, rows, imageDir, usedIds);
      if (!row) {
        console.log(`No match for ${slug}, keeping the drawing`);
        continue;
      }

      if (old)
        await fs.rm(path.join(PHOTO_DIR, path.basename(old.image)), {
          force: true,
        });
      const file = `${slug}.jpg`;
      await fs.copyFile(
        path.join(imageDir, `${row.id}.jpg`),
        path.join(PHOTO_DIR, file)
      );

      usedIds.add(`kaggle-${row.id}`);
      credits[slug] = {
        image: `/photos/${file}`,
        photoId: `kaggle-${row.id}`,
        source: "Fashion Product Images dataset (Kaggle)",
        sourceUrl: DATASET_URL,
        matched: `${row.articleType}, ${row.colour}, ${row.gender}`,
        rejectedIds: old ? [...(old.rejectedIds ?? []), old.photoId] : [],
      };
      copied++;
      if (!(COLOURS[color] ?? []).includes(row.colour)) wrongColour.push(slug);
      console.log(`${file}  <-  ${row.id}.jpg (${credits[slug].matched})`);
    }
  }

  await saveCredits(credits);
  if (wrongColour.length) {
    console.log(
      `\nNo photo in the right colour for these, so they use another colour (check them):\n  ${wrongColour.join("\n  ")}`
    );
  }
  console.log(
    `\nCopied ${copied} photos. Products without a match keep their drawing.`
  );

  // Rebuild products.json so the products point at their new photos
  // (importing buildCatalog.js runs it)
  console.log("");
  await import("./buildCatalog.js");
};

run().catch((error) => {
  console.error("Using the dataset photos failed:", error.message);
  process.exitCode = 1;
});
