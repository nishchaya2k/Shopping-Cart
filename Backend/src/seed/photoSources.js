/**
 * Where fetchImages.js finds photos. Each source has:
 *   name        - shown in the log
 *   delayMs     - pause before every request, to stay under its rate limit
 *   search(q)   - returns the request URL for a search
 *   toPhotos(json) - turns the reply into a list of photos, all in one shape:
 *     { id, imageUrl, pageUrl, photographer, photographerUrl, license }
 *
 * Openverse needs no account, so it is the default.
 * If PIXABAY_API_KEY is set in .env, Pixabay is used instead.
 */

// "by", "2.0" -> "CC BY 2.0"
const licenseName = (license = "", version = "") => {
  if (license === "cc0") return "CC0";
  if (license === "pdm") return "Public domain";
  return `CC ${license.toUpperCase()} ${version ?? ""}`.trim();
};

// Openverse: free photos with Creative Commons licences, no key needed.
// https://api.openverse.org  (anonymous use has a low rate limit, so we go slowly)
const openverse = {
  name: "Openverse",
  delayMs: 4000,
  search: (query) => {
    const params = new URLSearchParams({
      q: query,
      license_type: "commercial", // only photos a shop may use
      mature: "false",
      page_size: "20",
    });
    return `https://api.openverse.org/v1/images/?${params}`;
  },
  toPhotos: (json) =>
    (json.results ?? []).map((item) => ({
      id: `openverse-${item.id}`,
      imageUrl: item.thumbnail || item.url, // thumbnail is a small copy
      pageUrl: item.foreign_landing_url,
      photographer: item.creator || "Unknown",
      photographerUrl: item.creator_url || item.foreign_landing_url,
      license: licenseName(item.license, item.license_version),
    })),
};

// Pixabay: free photos, needs a free API key (PIXABAY_API_KEY in .env).
const pixabay = {
  name: "Pixabay",
  delayMs: 1200,
  search: (query) => {
    const params = new URLSearchParams({
      key: process.env.PIXABAY_API_KEY,
      q: query.slice(0, 100),
      image_type: "photo",
      category: "fashion",
      safesearch: "true",
      per_page: "20",
    });
    return `https://pixabay.com/api/?${params}`;
  },
  toPhotos: (json) =>
    (json.hits ?? []).map((hit) => ({
      id: `pixabay-${hit.id}`,
      imageUrl: hit.webformatURL,
      pageUrl: hit.pageURL,
      photographer: hit.user,
      photographerUrl: `https://pixabay.com/users/${hit.user}-${hit.user_id}/`,
      license: "Pixabay License",
    })),
};

export const pickPhotoSource = () =>
  process.env.PIXABAY_API_KEY ? pixabay : openverse;
