/**
 * Simple flat drawings, one per product type, filled with the product's
 * colour. buildCatalog.js saves one SVG file per (shape, colour).
 * Everything is drawn on a 200 x 200 canvas.
 */

// Darker version of a hex colour, for outlines and details
const darken = (hex, amount = 0.35) => {
  const n = parseInt(hex.slice(1), 16);
  const part = (shift) =>
    Math.round(((n >> shift) & 255) * (1 - amount))
      .toString(16)
      .padStart(2, "0");
  return `#${part(16)}${part(8)}${part(0)}`;
};

// Each shape returns SVG elements. c = fill colour, d = detail colour.
const SHAPES = {
  tshirt: (c, d) => `
    <path d="M72 40 L52 46 L22 72 L40 96 L58 84 L58 168 L142 168 L142 84 L160 96 L178 72 L148 46 L128 40 Q100 64 72 40 Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M72 40 Q100 64 128 40" fill="none" stroke="${d}" stroke-width="4"/>`,

  polo: (c, d) => `
    <path d="M72 40 L52 46 L22 72 L40 96 L58 84 L58 168 L142 168 L142 84 L160 96 L178 72 L148 46 L128 40 L100 58 Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M72 40 L100 58 L88 72 Z M128 40 L100 58 L112 72 Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <line x1="100" y1="58" x2="100" y2="92" stroke="${d}" stroke-width="3"/>
    <circle cx="100" cy="70" r="2.5" fill="${d}"/><circle cx="100" cy="82" r="2.5" fill="${d}"/>`,

  shirt: (c, d) => `
    <path d="M74 36 L52 44 L30 124 L48 128 L62 82 L62 172 L138 172 L138 82 L152 128 L170 124 L148 44 L126 36 L100 50 Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M74 36 L100 50 L86 64 Z M126 36 L100 50 L114 64 Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <line x1="100" y1="50" x2="100" y2="172" stroke="${d}" stroke-width="2.5"/>
    <circle cx="104" cy="80" r="2.5" fill="${d}"/><circle cx="104" cy="104" r="2.5" fill="${d}"/><circle cx="104" cy="128" r="2.5" fill="${d}"/><circle cx="104" cy="152" r="2.5" fill="${d}"/>
    <rect x="70" y="86" width="20" height="18" rx="2" fill="none" stroke="${d}" stroke-width="2"/>`,

  blouse: (c, d) => `
    <path d="M76 38 L54 46 L32 120 L50 124 L64 84 Q58 130 62 168 L138 168 Q142 130 136 84 L150 124 L168 120 L146 46 L124 38 L100 76 Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M76 38 L100 76 L124 38" fill="none" stroke="${d}" stroke-width="3"/>
    <path d="M64 150 Q100 158 136 150" fill="none" stroke="${d}" stroke-width="2" opacity="0.6"/>`,

  sweatshirt: (c, d) => `
    <path d="M72 40 L50 48 L28 128 L48 134 L62 88 L62 166 L138 166 L138 88 L152 134 L172 128 L150 48 L128 40 Q100 60 72 40 Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M72 40 Q100 60 128 40" fill="none" stroke="${d}" stroke-width="5"/>
    <path d="M62 156 L138 156 M28 128 L48 134 M152 134 L172 128" stroke="${d}" stroke-width="5"/>`,

  hoodie: (c, d) => `
    <path d="M72 44 L50 52 L28 130 L48 136 L62 90 L62 168 L138 168 L138 90 L152 136 L172 130 L150 52 L128 44 Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M72 46 Q70 18 100 16 Q130 18 128 46 Q100 70 72 46 Z" fill="${c}" stroke="${d}" stroke-width="3"/>
    <path d="M84 44 Q100 58 116 44" fill="none" stroke="${d}" stroke-width="3"/>
    <line x1="92" y1="56" x2="90" y2="84" stroke="${d}" stroke-width="2.5"/><line x1="108" y1="56" x2="110" y2="84" stroke="${d}" stroke-width="2.5"/>
    <path d="M76 124 L124 124 L132 152 L68 152 Z" fill="none" stroke="${d}" stroke-width="2.5"/>
    <path d="M62 158 L138 158" stroke="${d}" stroke-width="5"/>`,

  jacket: (c, d) => `
    <path d="M70 36 L48 46 L26 130 L46 136 L60 90 L60 170 L140 170 L140 90 L154 136 L174 130 L152 46 L130 36 L100 44 Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M70 36 L88 76 L100 44 L112 76 L130 36" fill="none" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <line x1="100" y1="44" x2="100" y2="170" stroke="${d}" stroke-width="3"/>
    <rect x="68" y="112" width="22" height="16" rx="2" fill="none" stroke="${d}" stroke-width="2.5"/>
    <rect x="110" y="112" width="22" height="16" rx="2" fill="none" stroke="${d}" stroke-width="2.5"/>
    <path d="M60 160 L140 160" stroke="${d}" stroke-width="4"/>`,

  coat: (c, d) => `
    <path d="M70 28 L48 38 L28 130 L46 136 L60 86 L56 186 L144 186 L140 86 L154 136 L172 130 L152 38 L130 28 L100 36 Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M70 28 L84 80 L100 36 L116 80 L130 28" fill="none" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M58 112 L142 112 L142 122 L58 122 Z" fill="${d}" opacity="0.55"/>
    <rect x="96" y="110" width="10" height="14" rx="1" fill="none" stroke="${d}" stroke-width="2"/>
    <circle cx="90" cy="92" r="3" fill="${d}"/><circle cx="110" cy="92" r="3" fill="${d}"/><circle cx="90" cy="140" r="3" fill="${d}"/><circle cx="110" cy="140" r="3" fill="${d}"/>`,

  jeans: (c, d) => `
    <path d="M64 28 L136 28 L144 178 L110 178 L100 84 L90 178 L56 178 Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M64 42 L136 42" stroke="${d}" stroke-width="3"/>
    <path d="M70 42 Q76 62 90 64 M130 42 Q124 62 110 64" fill="none" stroke="${d}" stroke-width="2.5"/>
    <line x1="100" y1="42" x2="100" y2="80" stroke="${d}" stroke-width="2.5"/>
    <circle cx="100" cy="35" r="3" fill="${d}"/>`,

  dress: (c, d) => `
    <path d="M80 30 L86 30 L92 54 L108 54 L114 30 L120 30 L122 64 L136 96 L162 178 L38 178 L64 96 L78 64 Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M70 96 Q100 104 130 96" fill="none" stroke="${d}" stroke-width="4"/>
    <path d="M70 140 Q85 150 100 140 Q115 150 130 140" fill="none" stroke="${d}" stroke-width="2" opacity="0.5"/>`,

  sneaker: (c, d) => `
    <path d="M24 132 L28 96 Q46 92 62 74 L88 72 Q110 98 150 104 Q176 110 178 132 Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M20 132 L182 132 Q182 148 166 148 L32 148 Q20 148 20 132 Z" fill="#f8fafc" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M68 84 L82 96 M76 78 L92 92 M86 76 L102 90" stroke="${d}" stroke-width="3" stroke-linecap="round"/>
    <path d="M110 118 Q140 112 168 124" fill="none" stroke="${d}" stroke-width="3"/>`,

  boot: (c, d) => `
    <path d="M58 28 L106 28 L108 108 Q150 112 168 128 Q176 140 172 150 L52 150 Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M48 150 L176 150 L176 166 L48 166 Z" fill="${d}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M58 40 L106 40" stroke="${d}" stroke-width="3"/>
    <rect x="76" y="56" width="14" height="44" rx="5" fill="none" stroke="${d}" stroke-width="2.5"/>`,

  sandal: (c, d) => `
    <path d="M22 142 Q20 128 40 126 L160 126 Q182 128 180 142 L180 150 L22 150 Z" fill="${d}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M50 128 Q70 82 100 84 Q118 86 120 128" fill="none" stroke="${c}" stroke-width="14" stroke-linecap="round"/>
    <path d="M132 128 Q148 104 164 128" fill="none" stroke="${c}" stroke-width="12" stroke-linecap="round"/>`,

  heel: (c, d) => `
    <path d="M30 120 Q40 104 70 108 Q120 116 150 72 L168 72 Q172 100 160 112 L152 116 L152 168 L144 168 L140 120 Q100 140 40 140 Q26 138 30 120 Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M78 110 Q100 86 120 98" fill="none" stroke="${d}" stroke-width="5" stroke-linecap="round"/>`,

  tote: (c, d) => `
    <path d="M74 70 Q74 30 100 30 Q126 30 126 70" fill="none" stroke="${d}" stroke-width="7"/>
    <path d="M44 66 L156 66 L168 176 L32 176 Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M70 66 L70 92 M130 66 L130 92" stroke="${d}" stroke-width="4"/>`,

  crossbody: (c, d) => `
    <path d="M40 40 Q100 -6 160 40" fill="none" stroke="${d}" stroke-width="5"/>
    <path d="M40 40 L48 92 M160 40 L152 92" stroke="${d}" stroke-width="5"/>
    <rect x="40" y="88" width="120" height="84" rx="14" fill="${c}" stroke="${d}" stroke-width="3"/>
    <path d="M40 104 Q40 88 56 88 L144 88 Q160 88 160 104 L160 128 Q100 146 40 128 Z" fill="${c}" stroke="${d}" stroke-width="3"/>
    <rect x="94" y="128" width="12" height="10" rx="2" fill="${d}"/>`,

  backpack: (c, d) => `
    <path d="M84 36 Q84 20 100 20 Q116 20 116 36" fill="none" stroke="${d}" stroke-width="6"/>
    <rect x="50" y="34" width="100" height="144" rx="30" fill="${c}" stroke="${d}" stroke-width="3"/>
    <rect x="66" y="112" width="68" height="50" rx="12" fill="${c}" stroke="${d}" stroke-width="3"/>
    <path d="M66 126 L134 126" stroke="${d}" stroke-width="2.5"/>
    <path d="M62 64 Q100 50 138 64" fill="none" stroke="${d}" stroke-width="3"/>`,

  beanie: (c, d) => `
    <circle cx="100" cy="40" r="14" fill="${c}" stroke="${d}" stroke-width="3"/>
    <path d="M42 130 Q40 52 100 50 Q160 52 158 130 Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <rect x="36" y="124" width="128" height="34" rx="8" fill="${c}" stroke="${d}" stroke-width="3"/>
    <path d="M52 126 V156 M68 126 V156 M84 126 V156 M100 126 V156 M116 126 V156 M132 126 V156 M148 126 V156" stroke="${d}" stroke-width="2.5" opacity="0.6"/>`,

  cap: (c, d) => `
    <path d="M40 120 Q38 60 100 56 Q156 58 160 120 Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M100 56 L100 120 M70 64 Q80 90 78 120 M130 64 Q120 90 122 120" fill="none" stroke="${d}" stroke-width="2" opacity="0.6"/>
    <circle cx="100" cy="56" r="5" fill="${d}"/>
    <path d="M120 118 Q176 112 188 132 Q160 142 112 132 Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>`,
};

/** Full SVG file for one shape in one colour. */
export const drawProduct = (shape, hex) => {
  const draw = SHAPES[shape];
  if (!draw) throw new Error(`No drawing for shape "${shape}"`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="400" height="400">${draw(
    hex,
    darken(hex)
  )}</svg>\n`;
};
