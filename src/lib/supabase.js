import { createClient } from "@supabase/supabase-js";

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
/** Supabase publishable key (sb_publishable_...). Safe in the browser: Row Level Security protects the data. */
export const SUPABASE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "";
export const IMAGE_BUCKET = "media";

/*
 * Guard: NEXT_PUBLIC_ variables are copied into the browser bundle, so a secret
 * key pasted here by mistake would be published. Fail the build instead.
 * Runs on the server (during `npm run build` pre-rendering); the check is
 * stripped from browser bundles.
 */
if (typeof window === "undefined" && (SUPABASE_PUBLISHABLE_KEY.startsWith("sb_secret_") || SUPABASE_PUBLISHABLE_KEY.includes("service_role"))) {
  throw new Error("Secret key found in a public variable. Refusing to build.");
}

/** Cache tag on every storefront read. The admin "publish" call revalidates it. */
export const SITE_TAG = "site";

export function isSupabaseConfigured() {
  return Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY);
}

/*
 * Why this keeps Supabase egress low:
 * Every request supabase-js makes from the storefront goes through Next's
 * fetch with `cache: 'force-cache'`, so the response is stored in Next's data
 * cache (on Vercel, a shared cache in front of all visitors). Pages are
 * statically generated from those cached responses. Shoppers get pre-built
 * HTML and never reach Supabase. The database is read again only when
 *   (a) the admin saves and /api/revalidate calls revalidateTag('site'), or
 *   (b) the 24-hour safety window (revalidate: 86400) expires,
 * and even then once per query, not once per visitor or per page.
 */
const cachedFetch = (input, init = {}) =>
  fetch(input, { ...init, cache: "force-cache", next: { revalidate: 86400, tags: [SITE_TAG] } });

let _public = null;

/** Read-only client for storefront (server) code. Responses go into Next's data cache. */
export function publicClient() {
  if (!isSupabaseConfigured()) return null;
  if (!_public) {
    _public = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: { fetch: cachedFetch },
    });
  }
  return _public;
}

let _admin = null;

/** Browser client for the admin panel ONLY. Uses normal (uncached) fetch. Shoppers never load it. */
export function adminClient() {
  if (!isSupabaseConfigured()) return null;
  if (!_admin) {
    _admin = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, storageKey: "hos-admin-auth" },
    });
  }
  return _admin;
}

/**
 * Uncached server client acting as a signed-in user (used by /api/revalidate
 * to check the caller is an admin). Never use publicClient() for this:
 * force-cache would cache the auth check itself.
 */
export function tokenClient(accessToken) {
  return createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: {
      headers: { Authorization: `Bearer ${accessToken}` },
      fetch: (input, init = {}) => fetch(input, { ...init, cache: "no-store" }),
    },
  });
}
