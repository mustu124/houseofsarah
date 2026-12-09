/*
 * Seed data for House of Sarah, from the product spreadsheet and photo folder.
 *
 * Used two ways:
 *  1. `node scripts/generate-seed-sql.mjs` turns it into supabase/seed.sql.
 *  2. If the Supabase env vars are missing, the site renders from this file
 *     so it still builds and previews.
 *
 * Once the database is seeded, the admin panel is the place to make changes.
 * Note: re-running seed.sql UPSERTS by slug, so it resets the seeded products
 * and categories back to what is in this file.
 */

export const DEFAULT_SIZES = ["XXS", "XS", "S", "M", "L", "XL", "XXL"];

/* =====================================================================
 * CATEGORIES  (edit names / order / card images here)
 * ===================================================================== */
export const seedCategories = [
  { slug: "sets", name: "Sets", image_url: "/products/lavender-reverie-set-1.webp", position: 1, is_visible: true },
  { slug: "dresses", name: "Dresses", image_url: "/products/ciel-set-1.webp", position: 2, is_visible: true },
  { slug: "tops", name: "Tops", image_url: "/products/soleil-shirt-1.webp", position: 3, is_visible: true },
  { slug: "bottoms", name: "Bottoms", image_url: "/products/olive-hour-2.webp", position: 4, is_visible: true },
  { slug: "outerwear", name: "Outerwear", image_url: "/products/silver-lining-1.webp", position: 5, is_visible: true },
];

/* =====================================================================
 * WHICH CATEGORY EACH PRODUCT IS IN  (first guesses: change freely)
 * product slug -> category slug from the list above
 * ===================================================================== */
export const PRODUCT_CATEGORY = {
  "pink-lemonade": "dresses",
  "mint-reverie-set": "sets",
  "lavender-reverie-set": "sets",
  "blush-green-set": "sets",
  "candy-rouge": "sets",
  solenne: "tops",
  "soleil-shirt": "tops",
  "cacao-muse": "tops",
  "lunelle-skirt": "bottoms",
  "ciel-set": "dresses",
  "silver-lining": "outerwear",
  "plum-pop": "sets",
  "pink-sorbet": "sets",
  "plaid-drape": "dresses",
  "olive-hour": "bottoms",
  "wine-whim": "tops",
};

/* =====================================================================
 * PRODUCTS
 * Prices are exactly as in the spreadsheet (whole rupees).
 * Descriptions are the spreadsheet copy rearranged into short "Label: text"
 * lines (one per line; the label shows in bold on the product page), with no
 * new claims added. Every product ends with a "Wash care:" line; those care
 * lines are standard guidance for each fabric, for the owner to confirm.
 * Photos: public/products/<slug>-<n>.webp, made by scripts/prepare-images.py.
 * ===================================================================== */
const imgs = (slug, n) => Array.from({ length: n }, (_, i) => `/products/${slug}-${i + 1}.webp`);

const PRODUCTS = [
  {
    slug: "pink-lemonade",
    name: "Pink Lemonade",
    price_inr: 2999,
    images: imgs("pink-lemonade", 2),
    description: "Fabric: Premium quality poplin, light weight and comfortable.\nFinish: Structured, non-stretch.\nWash care: Hand wash or gentle machine wash cold with similar colours. Do not bleach. Dry in shade and iron on medium heat.",
  },
  {
    slug: "mint-reverie-set",
    name: "Mint Reverie Set",
    price_inr: 3599,
    images: imgs("mint-reverie-set", 2),
    description: "Fabric: Premium quality poplin, breathable and non-stretch.\nDetails: Belt with delicate butterfly hand embroidery and metallic rings.\nWash care: Hand wash cold separately or dry clean. Do not wring or bleach. Dry in shade and iron on the reverse, avoiding the embroidery.",
  },
  {
    slug: "lavender-reverie-set",
    name: "Lavender Reverie Set",
    price_inr: 3599,
    images: imgs("lavender-reverie-set", 3),
    description: "Fabric: Premium quality poplin, breathable and non-stretch.\nDetails: Belt with delicate hand embroidery and metallic rings.\nWash care: Hand wash cold separately or dry clean. Do not wring or bleach. Dry in shade and iron on the reverse, avoiding the embroidery.",
  },
  {
    slug: "blush-green-set",
    name: "Blush Green Set",
    price_inr: 3499,
    images: imgs("blush-green-set", 4), // photo 4 shows the set with the skirt
    description: "Fabric: Premium quality breathable poplin.\nFinish: Structured, non-stretch.\nDetails: Gold metallic button detailing.\nWash care: Hand wash cold separately or dry clean. Do not wring or bleach. Dry in shade and iron on the reverse, avoiding the buttons.",
  },
  {
    slug: "candy-rouge",
    name: "Candy Rouge",
    price_inr: 3499,
    images: imgs("candy-rouge", 3),
    description: "Fabric: Premium quality breathable poplin, non-stretch.\nDetails: Lace detailing on the skirt and a metallic zip on the bomber jacket.\nWash care: Hand wash cold separately or dry clean. Do not wring or bleach. Dry in shade and iron on the reverse, avoiding the lace and zip.",
  },
  {
    slug: "solenne",
    name: "Solenne",
    price_inr: 2899,
    images: imgs("solenne", 2),
    description: "Fabric: Premium quality breathable poplin with cotton lining.\nFinish: Non-stretch.\nWash care: Hand wash or gentle machine wash cold with similar colours. Do not bleach. Dry in shade and iron on medium heat.",
  },
  {
    slug: "soleil-shirt",
    name: "Soleil Shirt",
    price_inr: 2599,
    images: imgs("soleil-shirt", 2),
    description: "Fabric: Premium quality breathable poplin.\nDetails: Hand embroidery detailing.\nWash care: Hand wash cold separately or dry clean. Do not wring or bleach. Dry in shade and iron on the reverse, avoiding the embroidery.",
  },
  {
    slug: "cacao-muse",
    name: "Cacao Muse",
    price_inr: 1799,
    images: imgs("cacao-muse", 2),
    description: "Fabric: Premium quality cotton linen.\nFinish: Structured, non-stretch.\nDetails: Chunky metallic gold buttons.\nWash care: Hand wash cold or gentle machine wash inside out. Do not bleach. Iron on medium heat while slightly damp.",
  },
  {
    slug: "lunelle-skirt",
    name: "Lunelle Skirt",
    price_inr: 1999,
    images: imgs("lunelle-skirt", 2),
    description: "Fabric: Premium quality breathable poplin with cotton lining.\nFinish: Structured, non-stretch.\nWash care: Hand wash or gentle machine wash cold with similar colours. Do not bleach. Dry in shade and iron on medium heat.",
  },
  {
    slug: "ciel-set",
    name: "Ciel Set",
    price_inr: 2499,
    images: imgs("ciel-set", 2),
    description: "Fabric: Premium quality breathable poplin, non-stretch.\nSet includes: A shirt dress and a belt cum skirt.\nWash care: Hand wash or gentle machine wash cold with similar colours. Do not bleach. Dry in shade and iron on medium heat.",
  },
  {
    slug: "silver-lining",
    name: "Silver Lining",
    price_inr: 2699,
    images: imgs("silver-lining", 1),
    description: "Fabric: Premium quality imported jute with a rich textured finish.\nSilhouette: Structured vest-style jacket.\nDetails: Elegant buttons, a statement collar and belt detailing on the shoulders and back.\nWash care: Dry clean only.",
  },
  {
    slug: "plum-pop",
    name: "Plum Pop",
    price_inr: 2499,
    images: imgs("plum-pop", 2),
    description: "Fabric: Premium quality imported satin, light weight and soft.\nSilhouette: Flowy skirt with a smooth, lustrous finish and a fluid drape.\nWash care: Dry clean recommended, or hand wash cold with a mild detergent. Do not wring. Dry in shade and iron on low heat on the reverse.",
  },
  {
    slug: "pink-sorbet",
    name: "Pink Sorbet",
    price_inr: 3199,
    images: imgs("pink-sorbet", 2),
    description: "Fabric: Premium quality poplin.\nSilhouette: Structured, figure-defining tube top with a flowy skirt.\nDetails: The skirt has a soft cotton lining for comfort and full opacity.\nWash care: Hand wash or gentle machine wash cold with similar colours. Do not bleach. Dry in shade and iron on medium heat.",
  },
  {
    slug: "plaid-drape",
    name: "Plaid Drape",
    price_inr: 3499,
    images: imgs("plaid-drape", 3), // photo 2 is the "Plaid Drape Set" shot
    description: "Fabric: Premium quality heavyweight cotton, breathable yet structured.\nSilhouette: Plaid dress with a beautiful drape.\nDetails: Metallic brooch detailing at the waist.\nWash care: Dry clean recommended to protect the brooch. If hand washing, use cold water, do not wring, and dry in shade.",
  },
  {
    slug: "olive-hour",
    name: "Olive Hour",
    price_inr: 2499,
    images: imgs("olive-hour", 2),
    description: "Fabric: Premium quality poly viscose, wrinkle resistant.\nSilhouette: Olive green pleated pant with a fluid drape and an elegant fall.\nWash care: Gentle hand wash cold. Do not wring or tumble dry. Dry in shade and iron on low heat along the pleats if needed.",
  },
  {
    slug: "wine-whim",
    name: "Wine Whim",
    price_inr: 1999,
    images: imgs("wine-whim", 2),
    description: "Fabric: Premium quality imported satin with a subtle sheen.\nSilhouette: Soft, flowy drape with structured shoulder pads.\nWash care: Dry clean recommended, or hand wash cold with a mild detergent. Do not wring. Dry in shade and iron on low heat on the reverse.",
  },
];

export const seedProducts = PRODUCTS.map((p, i) => ({
  ...p,
  category: PRODUCT_CATEGORY[p.slug] || null,
  sizes: DEFAULT_SIZES,
  is_active: true,
  is_new: true, // launch collection: everything starts as a new arrival
  position: i + 1,
}));

/*
 * site_settings row. Contact details are intentionally blank: the owner fills
 * them in the admin panel. Empty fields are hidden on the site.
 */
export const defaultSettings = {
  brand_name: "House of Sarah",
  logo_url: "/brand/logo.webp",
  whatsapp_number: "",
  whatsapp_greeting: "Hello House of Sarah!",
  currency_symbol: "₹",
  announcement: "Add pieces to your bag and send your order to us on WhatsApp",
  free_gift_threshold: null,
  footer_text: "House of Sarah is a women's fashion label.",
  contact_hours: "",
  contact_email: "",
  contact_phone: "",
  instagram_url: "",
  size_chart_url: "/brand/size-chart.webp",
};

/*
 * Default home page (homepage_sections), top to bottom.
 * Field definitions and defaults for each type live in src/lib/sections.js.
 * No testimonials, reviews or claims are seeded.
 */
export const seedSections = [
  {
    type: "hero",
    config: {
      eyebrow: "House of Sarah",
      heading: "The New Collection",
      subheading: "Poplin, satin and linen in soft, sunny colours",
      image: "/hero/hero-desktop.webp",
      cta_label: "Shop now",
      cta_href: "/shop",
    },
  },
  { type: "marquee", config: { items: ["Order on WhatsApp", "Sizes XXS to XXL", "Poplin, satin and linen", "New arrivals"] } },
  { type: "category_grid", config: { title: "Shop by category" } },
  { type: "product_grid", config: { title: "New arrivals", source: "new", limit: 8 } },
  {
    type: "whatsapp_cta",
    config: {
      heading: "Order on WhatsApp",
      text: "Have a question about a piece or your size? Send us a message on WhatsApp.",
      button_label: "Chat on WhatsApp",
    },
  },
].map((s, i) => ({ is_visible: true, position: i + 1, title: s.config.title || s.config.heading || null, ...s }));
