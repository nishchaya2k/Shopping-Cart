/**
 * Gives every product a real photo from the Kaggle dataset
 * "Fashion Product Images Dataset" by Param Aggarwal (sharp, full-size photos).
 *
 *   npm run dataset-photos
 *
 * It does NOT download the whole 25 GB dataset. It downloads styles.csv
 * (the type, colour and gender of every photo), picks the best match for
 * each of our products, then downloads only those photos (about 126).
 *
 * Downloads are kept in ~/kaggle-fashion-cache (outside this repo), so a
 * rerun is quick. Chosen photos are copied to Frontend/public/photos/
 * (made smaller on a Mac), credits go to photoCredits.json, and
 * products.json is rebuilt (same as npm run build-catalog).
 *
 * Products that already have a photo are kept. Don't like one?
 * In photoCredits.json add  "rejected": true  to its entry and run it again.
 */
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import { STYLES } from "./catalog.js";
import { slugify } from "./slugify.js";
import { parseStyles, rankMatches, isRightColour } from "./datasetMatch.js";
import { checkKaggleCli, downloadFile } from "./kaggle.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CREDITS_FILE = path.join(HERE, "photoCredits.json");
const PHOTO_DIR = path.join(HERE, "../../../Frontend/public/photos");
const CACHE_DIR = path.join(os.homedir(), "kaggle-fashion-cache");

const DATASET = "paramaggarwal/fashion-product-images-dataset";
const DATASET_URL = `https://www.kaggle.com/datasets/${DATASET}`;
// On Kaggle the files sit in a "fashion-dataset" folder; try the top level too
const FOLDERS = ["fashion-dataset/", ""];

const readCredits = async () => {
  try {
    return JSON.parse(await fs.readFile(CREDITS_FILE, "utf8"));
  } catch {
    return {};
  }
};

const saveCredits = (credits) =>
  fs.writeFile(CREDITS_FILE, `${JSON.stringify(credits, null, 2)}\n`);

// Full-size photos are big; on a Mac, shrink to at most 900px with the built-in "sips"
const shrink = async (file) => {
  if (process.platform !== "darwin") return;
  await promisify(execFile)("sips", ["-Z", "900", file]).catch(() => {});
};

// Downloads the first candidate photo that works and copies it into the site
const savePhoto = async (candidates, slug, usedIds, folder) => {
  for (const row of candidates) {
    try {
      const source = await downloadFile(
        DATASET,
        `${folder}images/${row.id}.jpg`,
        CACHE_DIR
      );
      const file = `${slug}.jpg`;
      await fs.copyFile(source, path.join(PHOTO_DIR, file));
      await shrink(path.join(PHOTO_DIR, file));
      return { row, file };
    } catch (error) {
      console.log(`  (photo ${row.id} skipped: ${error.message})`);
      usedIds.add(`kaggle-${row.id}`); // don't try it again
    }
  }
  return null;
};

// Downloads styles.csv and tells which folder the dataset files are in
const findStyles = async () => {
  let lastError;
  for (const folder of FOLDERS) {
    try {
      const stylesFile = await downloadFile(
        DATASET,
        `${folder}styles.csv`,
        CACHE_DIR
      );
      return { stylesFile, folder };
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
};

const run = async () => {
  await checkKaggleCli();
  await fs.mkdir(CACHE_DIR, { recursive: true });
  await fs.mkdir(PHOTO_DIR, { recursive: true });

  console.log("Getting styles.csv from Kaggle...");
  const { stylesFile, folder } = await findStyles();
  const rows = parseStyles(await fs.readFile(stylesFile, "utf8"));
  console.log(`Found ${rows.length} photos in the dataset.\n`);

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

      const saved = await savePhoto(
        rankMatches(style, color, rows, usedIds),
        slug,
        usedIds,
        folder
      );
      if (!saved) {
        console.log(`No photo for ${slug}, keeping the drawing`);
        continue;
      }

      const { row, file } = saved;
      usedIds.add(`kaggle-${row.id}`);
      credits[slug] = {
        image: `/photos/${file}`,
        photoId: `kaggle-${row.id}`,
        source: "Fashion Product Images dataset (Kaggle)",
        sourceUrl: DATASET_URL,
        matched: `${row.articleType}, ${row.colour}, ${row.gender}`,
        rejectedIds: old ? [...(old.rejectedIds ?? []), old.photoId] : [],
      };
      await saveCredits(credits); // saved after every photo, so a rerun resumes
      copied++;
      if (!isRightColour(row, color)) wrongColour.push(slug);
      console.log(`${file}  <-  ${row.id}.jpg (${credits[slug].matched})`);
    }
  }

  if (wrongColour.length) {
    console.log(
      `\nNo photo in the right colour for these, so they use another colour (check them):\n  ${wrongColour.join("\n  ")}`
    );
  }
  console.log(
    `\nCopied ${copied} photos. Products without a photo keep their drawing.\n`
  );

  // Rebuild products.json so the products point at their new photos
  // (importing buildCatalog.js runs it)
  await import("./buildCatalog.js");
};

run().catch((error) => {
  console.error("Getting the dataset photos failed:", error.message);
  process.exitCode = 1;
});
