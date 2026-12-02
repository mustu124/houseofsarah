/*
 * Homepage section types: ONE definition per type, with its fields and
 * defaults. Used by:
 *  - the admin editor (/admin/homepage) to build forms and new sections, and
 *  - the storefront, which runs every row through normalizeConfig() before
 *    rendering.
 *
 * Owners can only fill plain fields. There is no HTML anywhere: text is
 * stripped of tags here and React escapes it again when rendering; links
 * must be site paths, https, mailto: or tel:; images must be site paths or
 * https URLs.
 *
 * Field kinds: text, textarea, number, lines (array of strings), image, source.
 */

export const PRODUCT_GRID_MIN = 1;
export const PRODUCT_GRID_MAX = 12;

export const SECTION_TYPES = {
  hero: {
    label: "Hero (big image at the top)",
    fields: [
      { key: "eyebrow", label: "Eyebrow (small line above the heading)", kind: "text" },
      { key: "heading", label: "Heading", kind: "text" },
      { key: "subheading", label: "Sub-heading", kind: "text" },
      { key: "image", label: "Background image", kind: "image", maxSide: 1920 },
      { key: "cta_label", label: "Button label", kind: "text" },
      { key: "cta_href", label: "Button link", kind: "href", placeholder: "/shop" },
    ],
    defaults: { eyebrow: "", heading: "New collection", subheading: "", image: "", cta_label: "Shop now", cta_href: "/shop" },
  },
  marquee: {
    label: "Scrolling info strip",
    fields: [{ key: "items", label: "Messages (one per line)", kind: "lines" }],
    defaults: { items: ["Order on WhatsApp"] },
  },
  category_grid: {
    label: "Shop by category cards",
    fields: [{ key: "title", label: "Title", kind: "text" }],
    defaults: { title: "Shop by category" },
  },
  product_grid: {
    label: "Product grid",
    fields: [
      { key: "title", label: "Title", kind: "text" },
      { key: "source", label: "Which products", kind: "source" },
      { key: "limit", label: `How many (${PRODUCT_GRID_MIN} to ${PRODUCT_GRID_MAX})`, kind: "number", min: PRODUCT_GRID_MIN, max: PRODUCT_GRID_MAX },
    ],
    defaults: { title: "New arrivals", source: "new", limit: 8 },
  },
  banner: {
    label: "Image banner",
    fields: [
      { key: "image", label: "Background image", kind: "image", maxSide: 1920 },
      { key: "heading", label: "Heading", kind: "text" },
      { key: "text", label: "Text", kind: "textarea" },
      { key: "cta_label", label: "Button label", kind: "text" },
      { key: "cta_href", label: "Button link", kind: "href", placeholder: "/shop" },
    ],
    defaults: { image: "", heading: "", text: "", cta_label: "", cta_href: "/shop" },
  },
  text: {
    label: "Text block",
    fields: [
      { key: "heading", label: "Heading", kind: "text" },
      { key: "body", label: "Text (line breaks are kept)", kind: "textarea" },
    ],
    defaults: { heading: "", body: "" },
    hint: "Can be used for real customer testimonials. Only add real words from real customers, with their permission.",
  },
  whatsapp_cta: {
    label: "WhatsApp call-to-action",
    fields: [
      { key: "heading", label: "Heading", kind: "text" },
      { key: "text", label: "Text", kind: "textarea" },
      { key: "button_label", label: "Button label", kind: "text" },
    ],
    defaults: { heading: "Order on WhatsApp", text: "", button_label: "Chat on WhatsApp" },
    hint: "The button only appears once a WhatsApp number is set in Settings.",
  },
};

export const TYPE_KEYS = Object.keys(SECTION_TYPES);

/* ---------- safety helpers (no HTML, no unsafe links) ---------- */

/** Plain text only: drop anything that looks like an HTML tag, trim, cap length. */
export function plainText(v, max = 2000) {
  return String(v ?? "")
    .replace(/<[^>]*>/g, "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .trim()
    .slice(0, max);
}

/** Allowed link targets: /site/path, #anchor, https://, http://, mailto:, tel:. Anything else -> "". */
export function safeHref(v) {
  const s = String(v ?? "").trim();
  if (!s) return "";
  if (s.startsWith("/") && !s.startsWith("//")) return s;
  if (s.startsWith("#")) return s;
  if (/^(https?:\/\/|mailto:|tel:)/i.test(s)) return s;
  return "";
}

/** Allowed image sources: /site/path or https:// (http:// allowed only for localhost testing). */
export function safeImage(v) {
  const s = String(v ?? "").trim();
  if (!s) return "";
  if (s.startsWith("/") && !s.startsWith("//")) return s;
  if (/^https:\/\//i.test(s)) return s;
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//i.test(s)) return s;
  return "";
}

export function clampLimit(v) {
  const n = Math.round(Number(v));
  if (!Number.isFinite(n)) return SECTION_TYPES.product_grid.defaults.limit;
  return Math.min(PRODUCT_GRID_MAX, Math.max(PRODUCT_GRID_MIN, n));
}

/** product_grid source: "all", "new", or a category slug. */
export function cleanSource(v) {
  const s = String(v ?? "").trim().toLowerCase();
  if (s === "all" || s === "new") return s;
  return /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s) ? s : "all";
}

/* Older rows used different key names; map them so nothing breaks. */
const LEGACY = {
  hero: (c) => ({ image: c.image ?? c.image_desktop ?? c.image_mobile, subheading: c.subheading ?? c.script, cta_label: c.cta_label ?? c.button_label, cta_href: c.cta_href ?? c.button_link }),
  banner: (c) => ({ cta_label: c.cta_label ?? c.button_label, cta_href: c.cta_href ?? c.button_link }),
  product_grid: (c) => ({ source: c.source === "category" ? c.category_slug : c.source }),
};

/**
 * Returns a clean config for a type: only its defined fields, each sanitised
 * by kind, missing ones filled from defaults. `rowTitle` is the table's
 * title column, used as a fallback for title/heading on older rows.
 */
export function normalizeConfig(type, raw, rowTitle) {
  const def = SECTION_TYPES[type];
  if (!def) return null;
  let c = raw && typeof raw === "object" ? { ...raw } : {};
  if (LEGACY[type]) c = { ...c, ...Object.fromEntries(Object.entries(LEGACY[type](c)).filter(([, v]) => v !== undefined)) };
  if (rowTitle) {
    if (c.title === undefined && def.fields.some((f) => f.key === "title")) c.title = rowTitle;
    if (c.heading === undefined && def.fields.some((f) => f.key === "heading") && type !== "hero" && type !== "banner") c.heading = rowTitle;
  }

  const out = {};
  for (const f of def.fields) {
    const v = c[f.key] === undefined ? def.defaults[f.key] : c[f.key];
    switch (f.kind) {
      case "textarea":
        out[f.key] = plainText(v, 4000);
        break;
      case "lines":
        out[f.key] = (Array.isArray(v) ? v : String(v ?? "").split("\n")).map((x) => plainText(x, 200)).filter(Boolean).slice(0, 30);
        break;
      case "number":
        out[f.key] = clampLimit(v);
        break;
      case "image":
        out[f.key] = safeImage(v);
        break;
      case "href":
        out[f.key] = safeHref(v);
        break;
      case "source":
        out[f.key] = cleanSource(v);
        break;
      default:
        out[f.key] = plainText(v, 300);
    }
  }
  return out;
}

/** A short label for the admin list and the table's title column. */
export function sectionSummary(type, config) {
  const c = config || {};
  return c.title || c.heading || (Array.isArray(c.items) ? c.items.slice(0, 3).join(" · ") : "") || "";
}
