import "server-only";
import { publicClient } from "./supabase";
import { defaultSettings, seedCategories, seedProducts, seedSections } from "./seed";
import { clampLimit, normalizeConfig } from "./sections";

/*
 * Storefront data. Every read goes through publicClient(), whose fetch is
 * cached in Next's data cache (see supabase.js), so these run against
 * Supabase only on build, on admin publish, or once a day.
 *
 * Fallbacks, so the build never crashes:
 *  - Supabase not configured -> seed data from seed.js (site still previews).
 *  - Supabase returns an error -> safe defaults (empty lists, default settings),
 *    and the error is logged.
 */

async function read(label, query, fallback) {
  try {
    const { data, error } = await query;
    if (error) throw error;
    return data ?? fallback;
  } catch (e) {
    console.error(`[data] ${label} failed, using fallback:`, e?.message || e);
    return fallback;
  }
}

// Only the columns the storefront uses (no "*").
const SETTINGS_COLUMNS =
  "brand_name, logo_url, whatsapp_number, whatsapp_greeting, currency_symbol, announcement, free_gift_threshold, footer_text, contact_hours, contact_email, contact_phone, instagram_url, size_chart_url";

function normalizeSettings(row) {
  const s = { ...defaultSettings };
  for (const [k, v] of Object.entries(row || {})) if (v !== null && v !== undefined) s[k] = v;
  // Text fields are never null in the app, so components can test them simply.
  for (const k of ["announcement", "footer_text", "contact_hours", "contact_email", "contact_phone", "instagram_url", "size_chart_url", "logo_url"]) {
    s[k] = row && k in row ? row[k] || "" : s[k] || "";
  }
  return s;
}

/** DB row -> shape used by components. `price` = price_inr (whole rupees). */
function normalizeProduct({ category, price_inr, ...p }) {
  return {
    ...p,
    price: price_inr,
    category: typeof category === "string" ? category : category?.slug || null,
    images: p.images || [],
    sizes: p.sizes || [],
  };
}

export async function getSettings() {
  const sb = publicClient();
  if (!sb) return normalizeSettings(null);
  const row = await read("site_settings", sb.from("site_settings").select(SETTINGS_COLUMNS).eq("id", 1).maybeSingle(), null);
  return normalizeSettings(row);
}

export async function getCategories() {
  const sb = publicClient();
  if (!sb) return seedCategories.map((c) => ({ id: c.slug, ...c }));
  return read(
    "categories",
    sb.from("categories").select("id, name, slug, image_url, position").eq("is_visible", true).order("position").order("name"),
    []
  );
}

/**
 * Visible homepage_sections in position order: [{ id, type, config }].
 * Each config is run through normalizeConfig() (known fields only, no HTML,
 * safe links), and rows of unknown types are dropped.
 */
export async function getSections() {
  const sb = publicClient();
  const rows = sb
    ? await read(
        "homepage_sections",
        sb.from("homepage_sections").select("id, type, title, config, position").eq("is_visible", true).order("position"),
        []
      )
    : seedSections.map((s, i) => ({ id: `seed-${i}`, ...s }));
  return rows
    .map((r) => ({ id: r.id, type: r.type, position: r.position, config: normalizeConfig(r.type, r.config, r.title) }))
    .filter((r) => r.config);
}

/** The WHOLE active catalogue in ONE query. Filter in memory elsewhere. */
export async function getAllProducts() {
  const sb = publicClient();
  if (!sb) return seedProducts.filter((p) => p.is_active).map((p) => normalizeProduct({ id: p.slug, ...p }));
  const rows = await read(
    "products",
    sb
      .from("products")
      .select("id, name, slug, description, price_inr, images, sizes, is_new, position, category:categories(slug)")
      .eq("is_active", true)
      .order("position")
      .order("created_at"),
    []
  );
  return rows.map(normalizeProduct);
}

/** Category slug a product_grid shows, or null for "all" / "new". (config is already normalised.) */
export function sectionCategory(config) {
  return config.source && config.source !== "all" && config.source !== "new" ? config.source : null;
}

/** Products for a product_grid section, chosen in memory from getAllProducts(). 1 to 12. */
export function productsForSection(config, products) {
  const cat = sectionCategory(config);
  let list = products;
  if (config.source === "new") list = list.filter((p) => p.is_new);
  else if (cat) list = list.filter((p) => p.category === cat);
  return list.slice(0, clampLimit(config.limit));
}
