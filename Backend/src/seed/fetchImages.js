/**
 * Downloads one real photo per product.
 *
 *   npm run fetch-images
 *
 * No account needed: photos come from Openverse (free Creative Commons photos).
 * If you add PIXABAY_API_KEY to Backend/.env, Pixabay is used instead.
 *
 * Writes:
 *   Frontend/public/photos/<product-slug>.<jpg|png|webp>   (the photos)
 *   Backend/src/seed/photoCredits.json   (photographer, licence and link per photo)
 *
 * It saves after every photo, so you can stop it or run it again any time:
 * products that already have a photo are skipped.
 * If no photo is found, the product keeps its drawing.
 *
 * Don't like a photo? In photoCredits.json add  "rejected": true  to its
 * entry and run the script again. It picks a different photo.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { STYLES } from "./catalog.js";
import { slugify } from "./slugify.js";
import { pickPhotoSource } from "./photoSources.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CREDITS_FILE = path.join(HERE, "photoCredits.json");
const PHOTO_DIR = path.join(HERE, "../../../Frontend/public/photos");
const EXTENSIONS = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const source = pickPhotoSource();

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

class RateLimitError extends Error {
  message = `${source.name} is still rate limiting. Wait a while (up to an hour), then run it again`;
}

// Every request waits a little first, to stay under the source's limit.
// If it still says "too many requests" (status 429), wait and try again:
// up to 5 times, as long as the server asks or longer each time.
const politeFetch = async (url) => {
  for (let attempt = 1; attempt <= 5; attempt++) {
    await wait(source.delayMs);
    const response = await fetch(url, {
      headers: { "User-Agent": "shopping-cart-seed-script/1.0" },
    });
    if (response.status !== 429) return response;

    const askedSeconds = Number(
      response.headers.get("retry-after") ??
        response.headers.get("x-ratelimit-reset")
    );
    const seconds =
      askedSeconds > 0 && askedSeconds < 300 ? askedSeconds + 1 : 20 * attempt;
    console.log(`Rate limit hit, waiting ${seconds}s (try ${attempt} of 5)...`);
    await wait(seconds * 1000);
  }
  throw new RateLimitError();
};

const searchPhotos = async (query) => {
  const response = await politeFetch(source.search(query));
  if (!response.ok) {
    throw new Error(`${source.name} search failed (${response.status})`);
  }
  return source.toPhotos(await response.json());
};

// Try "colour + style" first, then the style alone.
// Returns a few photos not used yet, so two products don't share one picture.
const findPhotos = async (style, color, usedIds) => {
  const queries = [`${color} ${style.name}`, style.name];
  for (const query of queries) {
    const photos = (await searchPhotos(query)).filter(
      (p) => p.imageUrl && !usedIds.has(p.id)
    );
    if (photos.length) return photos.slice(0, 3);
  }
  return [];
};

// Saves the photo and returns its file name, e.g. "pique-polo-shirt-red.jpg"
const downloadPhoto = async (photo, slug) => {
  const response = await politeFetch(photo.imageUrl);
  if (!response.ok) throw new Error(`Download failed (${response.status})`);

  const type = (response.headers.get("content-type") ?? "").split(";")[0];
  const extension = EXTENSIONS[type];
  if (!extension) throw new Error(`Not a photo (${type || "unknown type"})`);

  const file = `${slug}.${extension}`;
  const bytes = Buffer.from(await response.arrayBuffer());
  await fs.writeFile(path.join(PHOTO_DIR, file), bytes);
  return file;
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

// Every product as { style, color, slug }
const allProducts = () =>
  STYLES.flatMap((style) =>
    style.colors.map((color) => ({
      style,
      color,
      slug: `${slugify(style.name)}-${slugify(color)}`,
    }))
  );

const run = async () => {
  console.log(
    `Getting photos from ${source.name}. This takes a few minutes.\n`
  );
  await fs.mkdir(PHOTO_DIR, { recursive: true });
  const credits = await readCredits();

  // Every photo already used or rejected, so it is never picked again
  const usedIds = new Set(
    Object.values(credits).flatMap((c) => [c.photoId, ...(c.rejectedIds ?? [])])
  );
  let fetched = 0;

  for (const { style, color, slug } of allProducts()) {
    const old = credits[slug];
    if (old && !old.rejected) continue; // already has a good photo

    try {
      if (old) {
        const oldFile = path.join(PHOTO_DIR, path.basename(old.image));
        await fs.rm(oldFile, { force: true });
      }

      // Use the first photo that downloads fine
      let photo = null;
      let file = null;
      for (const candidate of await findPhotos(style, color, usedIds)) {
        try {
          file = await downloadPhoto(candidate, slug);
          photo = candidate;
          break;
        } catch (error) {
          if (error instanceof RateLimitError) throw error;
          usedIds.add(candidate.id); // don't try this one again
        }
      }
      if (!photo) {
        console.log(`No photo found for ${slug}, keeping the drawing`);
        continue;
      }

      usedIds.add(photo.id);
      credits[slug] = {
        image: `/photos/${file}`,
        photoId: photo.id,
        source: source.name,
        sourceUrl: photo.pageUrl,
        photographer: photo.photographer,
        photographerUrl: photo.photographerUrl,
        license: photo.license,
        rejectedIds: old ? [...(old.rejectedIds ?? []), old.photoId] : [],
      };
      await saveCredits(credits); // saved after every photo, so a rerun resumes
      fetched++;
      console.log(`Saved ${file} (photo by ${photo.photographer})`);
    } catch (error) {
      if (error instanceof RateLimitError) {
        console.log(`\n${error.message}. Photos so far are kept.`);
        break;
      }
      console.log(`Skipped ${slug}: ${error.message}`);
    }
  }

  await saveCredits(credits);
  console.log(
    `\nNew photos: ${fetched}. Products without a photo yet keep their drawing.`
  );
};

run().catch((error) => {
  console.error("Fetching photos failed:", error.message);
  process.exitCode = 1;
});
