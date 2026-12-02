import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { isSupabaseConfigured, SITE_TAG, tokenClient } from "@/lib/supabase";

// Never cache or pre-render this route.
export const dynamic = "force-dynamic";

/*
 * Publish: called by the admin panel after every save (and by "Refresh
 * website now"). Drops every cached storefront read (tag "site"), so the
 * static pages rebuild with fresh data on their next visit.
 *
 *   401  no token, or the token is invalid/expired
 *   403  valid user, but not in admin_users
 *
 * Uses only the publishable key plus the caller's own Bearer token, so both
 * checks run as that user under Row Level Security. No secret key is needed.
 */
export async function POST(request) {
  if (!isSupabaseConfigured()) return NextResponse.json({ error: "Supabase is not configured" }, { status: 500 });

  const token = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim();
  if (!token) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const sb = tokenClient(token);

  // 1. Verify the token with Supabase Auth.
  const { data: userData, error: userError } = await sb.auth.getUser(token);
  const user = userData?.user;
  if (userError || !user) return NextResponse.json({ error: "Session expired. Please sign in again." }, { status: 401 });

  // 2. Must be listed in admin_users (RLS: a user can read only their own row).
  const { data: adminRow, error: adminError } = await sb.from("admin_users").select("user_id").eq("user_id", user.id).maybeSingle();
  if (adminError || !adminRow) return NextResponse.json({ error: "Not an admin" }, { status: 403 });

  // 3. Refresh the storefront.
  revalidateTag(SITE_TAG);
  return NextResponse.json({ ok: true, revalidatedAt: new Date().toISOString() });
}
