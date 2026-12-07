/**
 * Downloads one real photo per product from Pixabay (free).
 *
 *   1. Sign up at https://pixabay.com, then copy your key from
 *      https://pixabay.com/api/docs/  (it is shown under "key")
 *   2. Add it to Backend/.env as  PIXABAY_API_KEY=your_key
 *   3. npm run fetch-images
 *
 * Writes:
 *   Frontend/public/photos/<product-slug>.jpg   (the photos)
 *   Backend/src/seed/photoCredits.json          (photographer credit per photo)
 *
 * Products that already have a photo are skipped, so you can run it again
 * after a failure. If no photo is found, the product keeps its drawing.
 *
 * Don't like a photo? In photoCredits.json add  "rejected": true  to its
 * entry and run the script again. It picks a different photo.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { STYLES } from "./catalog.js";
import { slugify } from "./slugify.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CREDITS_FILE = path.join(HERE, "photoCredits.json");
const PHOTO_DIR = path.join(HERE, "../../../Frontend/public/photos");
const SEARCH_URL = "https://pixabay.com/api/";

// Pixabay allows 100 searches a minute, so wait a little between them
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const readCredits = async () => {
  try {
    return JSON.parse(await fs.readFile(CREDITS_FILE, "utf8"));
  } catch {
    return {};
  }
};

// Ask Pixabay for fashion photos matching the words, e.g. "red pique polo shirt"
const searchPhotos = async (query) => {
  const params = new URLSearchParams({
    key: process.env.PIXABAY_API_KEY,
    q: query.slice(0, 100),
    image_type: "photo",
    category: "fashion",
    safesearch: "true",
    per_page: "20",
  });
  await wait(700);
  const response = await fetch(`${SEARCH_URL}?${params}`);
  if (!response.ok) {
    throw new Error(`Pixabay search failed (${response.status})`);
  }
  const { hits = [] } = await response.json();
  return hits;
};

// Try "colour + style" first, then the style alone.
// Skip photos already used, so two colours don't share one picture.
const findPhoto = async (style, color, usedIds) => {
  const queries = [`${color} ${style.name}`, style.name];
  for (const query of queries) {
    const photos = await searchPhotos(query);
    const photo = photos.find((p) => !usedIds.has(p.id));
    if (photo) return photo;
  }
  return null;
};

const downloadPhoto = async (photo, file) => {
  const response = await fetch(photo.webformatURL);
  if (!response.ok) throw new Error(`Download failed (${response.status})`);
  const bytes = Buffer.from(await response.arrayBuffer());
  await fs.writeFile(path.join(PHOTO_DIR, file), bytes);
};

const run = async () => {
  if (!process.env.PIXABAY_API_KEY) {
    throw new Error("Add PIXABAY_API_KEY to Backend/.env first");
  }

  await fs.mkdir(PHOTO_DIR, { recursive: true });
  const credits = await readCredits();
  // Every photo already used or rejected, so it is never picked again
  const usedIds = new Set(
    Object.values(credits).flatMap((c) => [c.photoId, ...(c.rejectedIds ?? [])])
  );
  let fetched = 0;
  let missing = 0;

  for (const style of STYLES) {
    for (const color of style.colors) {
      const slug = `${slugify(style.name)}-${slugify(color)}`;
      const old = credits[slug];
      if (old && !old.rejected) continue; // already has a good photo

      try {
        const photo = await findPhoto(style, color, usedIds);
        if (!photo) {
          console.log(`No photo found for ${slug}, keeping the drawing`);
          missing++;
          continue;
        }

        const file = `${slug}.jpg`;
        await downloadPhoto(photo, file);
        usedIds.add(photo.id);
        credits[slug] = {
          image: `/photos/${file}`,
          photoId: photo.id,
          pixabayUrl: photo.pageURL,
          photographer: photo.user,
          photographerUrl: `https://pixabay.com/users/${photo.user}-${photo.user_id}/`,
          rejectedIds: old ? [...(old.rejectedIds ?? []), old.photoId] : [],
        };
        fetched++;
        console.log(`Saved ${file} (photo by ${photo.user})`);
      } catch (error) {
        console.log(`Skipped ${slug}: ${error.message}`);
        missing++;
      }
    }
  }

  await fs.writeFile(CREDITS_FILE, `${JSON.stringify(credits, null, 2)}\n`);
  console.log(`\nNew photos: ${fetched}. Still using drawings: ${missing}.`);
};

run().catch((error) => {
  console.error("Fetching photos failed:", error.message);
  process.exitCode = 1;
});
