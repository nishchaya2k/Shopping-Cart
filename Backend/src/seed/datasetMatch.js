/**
 * Matching our products to photos in the Kaggle "Fashion Product Images" dataset.
 * The dataset's styles.csv says the type, colour and gender of every photo.
 */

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
// styles.csv: id,gender,masterCategory,subCategory,articleType,baseColour,
//             season,year,usage,productDisplayName
// (the name sometimes contains commas, so everything after the 9th comma is the name)
export const parseStyles = (csv) =>
  csv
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

export const isRightColour = (row, color) =>
  (COLOURS[color] ?? []).includes(row.colour);

/**
 * Dataset photos for one product, best first:
 * type + colour + gender, then type + colour, then type + gender.
 * Photos whose name mentions our tags ("polo", "denim"...) come first in each group.
 */
export const rankMatches = (style, color, rows, usedIds, limit = 5) => {
  const types =
    TYPES_BY_NAME.find(([pattern]) => pattern.test(style.name))?.[1] ??
    TYPES_BY_SHAPE[style.shape];
  const genders = GENDERS[style.gender] ?? GENDERS.unisex;

  const rules = [
    (r) => isRightColour(r, color) && genders.includes(r.gender),
    (r) => isRightColour(r, color),
    (r) => genders.includes(r.gender),
  ];
  const score = (row) =>
    style.tags.filter((tag) => row.name.includes(tag)).length;

  const picked = [];
  for (const type of types) {
    for (const rule of rules) {
      const matches = rows
        .filter(
          (r) =>
            r.articleType === type &&
            rule(r) &&
            !usedIds.has(`kaggle-${r.id}`) &&
            !picked.includes(r)
        )
        .sort((a, b) => score(b) - score(a) || Number(a.id) - Number(b.id));
      picked.push(...matches.slice(0, limit - picked.length));
      if (picked.length >= limit) return picked;
    }
  }
  return picked;
};
