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
  "off-duty-track": "bottoms",
};

/* =====================================================================
 * PRODUCTS
 * Prices are exactly as in the spreadsheet (whole rupees).
 * `fit` is the spreadsheet description (only obvious typos fixed). It is shown
 * as "Silhouette & Fit:", followed by the same "Care Instructions:" line for
 * every product and, once the owner provides it, "Colour:".
 * Photos: public/products/<slug>-<n>.webp, made by scripts/prepare-images.py
 * (and scripts/prepare-new-images.py for the December 2026 photos).
 * ===================================================================== */

/** The same care line for every product (owner's wording, made general). */
export const CARE_INSTRUCTIONS = "Dry clean only or gentle cold hand wash inside-out; lay flat to dry.";

const imgs = (slug, n) => Array.from({ length: n }, (_, i) => `/products/${slug}-${i + 1}.webp`);

const PRODUCTS = [
  {
    slug: "pink-lemonade",
    name: "Pink Lemonade",
    price_inr: 2999,
    images: imgs("pink-lemonade", 2),
    fit: "Crafted from premium quality Poplin, this light weight fabric offers a comfortable feel with a structured non stretch finish",
    colour: "",
  },
  {
    slug: "mint-reverie-set",
    name: "Mint Reverie Set",
    price_inr: 3599,
    images: imgs("mint-reverie-set", 2),
    fit: "Crafted with premium quality Poplin which is breathable and non stretch. The belt features delicate butterfly hand embroidery and metallic rings.",
    colour: "",
  },
  {
    slug: "lavender-reverie-set",
    name: "Lavender Reverie Set",
    price_inr: 3599,
    images: imgs("lavender-reverie-set", 3),
    fit: "Crafted with premium quality poplin which is breathable and non stretch. The belt features delicate hand embroidery and metallic rings",
    colour: "",
  },
  {
    slug: "blush-green-set",
    name: "Blush Green Set",
    price_inr: 3499,
    images: imgs("blush-green-set", 4), // photo 4 shows the set with the skirt
    fit: "Premium quality breathable poplin fabric with structured non stretch finish, complemented by gold metallic button detailing.",
    colour: "",
  },
  {
    slug: "candy-rouge",
    name: "Candy Rouge",
    price_inr: 3499,
    images: imgs("candy-rouge", 3),
    fit: "Crafted with premium quality breathable poplin with non stretch finish with lace detailing on the skirt and metallic zip in the bomber jacket",
    colour: "",
  },
  {
    slug: "solenne",
    name: "Solenne",
    price_inr: 2899,
    images: imgs("solenne", 2),
    fit: "Crafted with premium quality breathable poplin with cotton lining and non stretch finish",
    colour: "",
  },
  {
    slug: "soleil-shirt",
    name: "Soleil Shirt",
    price_inr: 2599,
    images: imgs("soleil-shirt", 2),
    fit: "Crafted with premium quality breathable poplin with hand embroidery detailing",
    colour: "",
  },
  {
    slug: "cacao-muse",
    name: "Cacao Muse",
    price_inr: 1799,
    images: imgs("cacao-muse", 2),
    fit: "Crafted with premium quality cotton linen with structured non stretch finish and chunky metallic gold button detailing",
    colour: "",
  },
  {
    slug: "lunelle-skirt",
    name: "Lunelle Skirt",
    price_inr: 1999,
    images: imgs("lunelle-skirt", 2),
    fit: "Crafted with premium quality breathable poplin with structured non stretch finish and cotton lining.",
    colour: "",
  },
  {
    slug: "ciel-set",
    name: "Ciel Set",
    price_inr: 2499,
    images: imgs("ciel-set", 2),
    fit: "Crafted with premium quality breathable poplin with non stretch finish. Comes with a shirt dress and a belt cum skirt.",
    colour: "",
  },
  {
    slug: "silver-lining",
    name: "Silver Lining",
    price_inr: 2699,
    images: imgs("silver-lining", 1),
    fit: "Crafted from premium quality imported jute fabric, this vest style jacket features a rich textured finish with a structured silhouette. Enhanced with elegant button detailing a statement collar and distinctive belt detailing on the shoulders & back, it brings together refined craftsmanship & contemporary sophistication.",
    colour: "",
  },
  {
    slug: "plum-pop",
    name: "Plum Pop",
    price_inr: 2499,
    images: imgs("plum-pop", 2),
    fit: "Crafted from premium quality imported satin, this flowy skirt features a smooth lustrous finish with a beautiful fluid drape. Its light weight soft texture adds effortless movement and an elegant, graceful appeal.",
    colour: "",
  },
  {
    slug: "pink-sorbet",
    name: "Pink Sorbet",
    price_inr: 3199,
    images: imgs("pink-sorbet", 2),
    fit: "Crafted from premium quality Poplin this ensemble features a structured figure-defining tube top paired with a beautiful flowy skirt. The skirt comes with a soft cotton lining for added comfort and complete opacity, ensuring a seamless blend of elegance and ease.",
    colour: "",
  },
  {
    slug: "plaid-drape",
    name: "Plaid Drape",
    price_inr: 3499,
    images: imgs("plaid-drape", 3), // photo 2 is the "Plaid Drape Set" shot
    fit: "Crafted from premium quality heavyweight cotton, this plaid dress offers a breathable yet structured feel with a beautiful drape. Featuring elegant metallic brooch detailing at the waist, it adds a refined touch while ensuring comfort and effortless style.",
    colour: "",
  },
  {
    slug: "olive-hour",
    name: "Olive Hour",
    price_inr: 2499,
    images: imgs("olive-hour", 2),
    fit: "Crafted from premium quality poly viscose fabric, this olive green pleated pant features a beautiful fluid drape and a naturally elegant fall. The wrinkle resistant fabric ensures a polished look while offering comfort and effortless sophistication.",
    colour: "",
  },
  {
    slug: "wine-whim",
    name: "Wine Whim",
    price_inr: 1999,
    images: imgs("wine-whim", 2),
    fit: "Crafted from premium quality imported satin, this top features a soft flowy drape with a subtle sheen. The structured shoulder pads add definition to the silhouette, creating a perfect balance of fluidity and structure.",
    colour: "",
  },
  {
    // December 2026. Hidden (is_active: false) until the owner sets the price,
    // the Silhouette & Fit text and the colour in Admin -> Products.
    slug: "off-duty-track",
    name: "Off Duty Track",
    price_inr: 0,
    images: imgs("off-duty-track", 4),
    fit: "",
    colour: "",
    is_active: false,
  },
];

/** "Label: text" lines shown under Product details (labels in bold). Empty parts are left out. */
export function productDetails({ fit, colour }) {
  return [fit && `Silhouette & Fit: ${fit}`, `Care Instructions: ${CARE_INSTRUCTIONS}`, colour && `Colour: ${colour}`].filter(Boolean).join("\n");
}

export const seedProducts = PRODUCTS.map(({ fit, colour, ...p }, i) => ({
  ...p,
  description: productDetails({ fit, colour }),
  category: PRODUCT_CATEGORY[p.slug] || null,
  sizes: DEFAULT_SIZES,
  is_active: p.is_active ?? true,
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
 * The client photos and the three reviews were supplied by the owner
 * (December 2026); nothing here is made up.
 */
export const CLIENT_PHOTOS = Array.from({ length: 7 }, (_, i) => `/clients/client-${i + 1}.webp`);

export const CUSTOMER_REVIEWS = [
  {
    text: "Absolutely loved my experience with House of Sarah! The collection is so thoughtfully curated, effortlessly chic and beautifully designed. I love how each piece strikes the perfect balance between elegance, comfort and style. You can really see the love for women and attention to detail that goes into every outfit ⭐",
    name: "",
  },
  {
    text: "Love, love wearing the Blue Dress Shirt! 💙 My go-to chic outfit that feels like a second skin — effortlessly stylish, just the right amount of dressy, and best of all, no worrying about a Marilyn Monroe moment!",
    name: "",
  },
  {
    text: "Had such a lovely experience with House of Sarah! I absolutely love their approach to western wear. Their designs are fresh, playful and effortlessly stylish, with such interesting silhouettes and thoughtful little details that make each piece stand out. I own their white and lilac skirt set with the butterfly belt and absolutely love it. Definitely a brand to watch out for! ❤",
    name: "",
  },
];

export const HERO_IMAGE = "/hero/hero-2026.webp";

export const seedSections = [
  {
    type: "hero",
    config: {
      eyebrow: "House of Sarah",
      heading: "The New Collection",
      subheading: "Poplin, satin and linen in soft, sunny colours",
      image: HERO_IMAGE,
      layout: "split",
      cta_label: "Shop now",
      cta_href: "/shop",
    },
  },
  { type: "marquee", config: { items: ["Order on WhatsApp", "Shipping PAN India", "Sizes XXS to XXL", "Poplin, satin and linen", "New arrivals"] } },
  { type: "category_grid", config: { title: "Shop by category" } },
  { type: "product_grid", config: { title: "New arrivals", source: "new", limit: 8 } },
  { type: "gallery", config: { title: "The House of Sarah Family", images: CLIENT_PHOTOS } },
  { type: "reviews", config: { title: "Happy Customers", items: CUSTOMER_REVIEWS } },
  {
    type: "whatsapp_cta",
    config: {
      heading: "Order on WhatsApp",
      text: "Have a question about a piece or your size? Send us a message on WhatsApp.",
      button_label: "Chat on WhatsApp",
    },
  },
].map((s, i) => ({ is_visible: true, position: i + 1, title: s.config.title || s.config.heading || null, ...s }));
