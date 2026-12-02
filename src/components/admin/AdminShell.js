"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { adminClient, isSupabaseConfigured } from "@/lib/supabase";

const AdminContext = createContext(null);

/** { sb, session, publish, notify } for admin pages. */
export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used inside <AdminShell>");
  return ctx;
}

const NAV = [
  ["/admin", "Dashboard"],
  ["/admin/homepage", "Homepage"],
  ["/admin/settings", "Settings"],
  ["/admin/categories", "Categories"],
  ["/admin/products", "Products"],
];

/**
 * Tells the live site to refresh: POST /api/revalidate with the admin's
 * access token. The route checks the token and admin_users, then
 * revalidates the "site" cache tag. Returns { ok, error }.
 */
export async function publishSite(sb) {
  try {
    const { data } = await sb.auth.getSession();
    const token = data.session?.access_token;
    if (!token) return { ok: false, error: "Not signed in" };
    const res = await fetch("/api/revalidate", { method: "POST", headers: { Authorization: `Bearer ${token}` } });
    const body = await res.json().catch(() => ({}));
    return res.ok ? { ok: true } : { ok: false, error: body.error || `HTTP ${res.status}` };
  } catch (e) {
    return { ok: false, error: e.message };
  }
}

/**
 * Guards every admin page except /admin/login:
 *  1. no session      -> redirect to /admin/login
 *  2. not in admin_users -> "no admin access" + sign out
 *  3. otherwise       -> sidebar layout + page
 */
export default function AdminShell({ children }) {
  const sb = adminClient();
  const router = useRouter();
  const pathname = usePathname();
  const [session, setSession] = useState(undefined); // undefined = still loading
  const [isAdmin, setIsAdmin] = useState(null); // null = still checking
  const [status, setStatus] = useState(null); // { kind: "ok" | "error" | "busy", text }
  const [navOpen, setNavOpen] = useState(false);

  useEffect(() => {
    if (!sb) return;
    sb.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, [sb]);

  useEffect(() => {
    if (session === null) router.replace("/admin/login");
  }, [session, router]);

  const userId = session?.user?.id;
  useEffect(() => {
    if (!sb || !userId) return;
    setIsAdmin(null);
    // RLS lets a user read only their own admin_users row.
    sb.from("admin_users")
      .select("user_id")
      .eq("user_id", userId)
      .maybeSingle()
      .then(({ data, error }) => setIsAdmin(!error && Boolean(data)));
  }, [sb, userId]);

  useEffect(() => setNavOpen(false), [pathname]);

  const publish = useCallback(
    async (what = "Saved") => {
      setStatus({ kind: "busy", text: `${what}. Updating the website…` });
      const r = await publishSite(sb);
      setStatus(
        r.ok
          ? { kind: "ok", text: `${what}. The website is updated.` }
          : { kind: "error", text: `${what}, but the website could not be refreshed (${r.error}). Use “Refresh website now” on the Dashboard.` }
      );
      return r.ok;
    },
    [sb]
  );

  const notify = useCallback((kind, text) => setStatus({ kind, text }), []);

  async function signOut() {
    await sb.auth.signOut();
    router.replace("/admin/login");
  }

  if (!isSupabaseConfigured()) {
    return (
      <Centered>
        <h1>Admin not configured</h1>
        <p>
          Set <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> in Vercel (or <code>.env.local</code> for local use), then
          redeploy.
        </p>
      </Centered>
    );
  }

  if (session === undefined || session === null) return <Centered>Loading…</Centered>;
  if (isAdmin === null) return <Centered>Checking access…</Centered>;

  if (!isAdmin) {
    return (
      <Centered>
        <h1>This account does not have admin access</h1>
        <p className="a-hint">Signed in as {session.user.email}.</p>
        <button type="button" className="btn btn--block" onClick={signOut}>
          Sign out
        </button>
      </Centered>
    );
  }

  return (
    <AdminContext.Provider value={{ sb, session, publish, notify }}>
      <div className="admin admin--panel">
        <aside className={`a-side${navOpen ? " is-open" : ""}`}>
          <div className="a-side__top">
            <Link href="/admin" className="a-side__brand">
              <img src="/brand/logo.webp" alt="" width="700" height="395" />
              <span>Admin</span>
            </Link>
            <button type="button" className="a-side__toggle" aria-expanded={navOpen} aria-controls="admin-nav" onClick={() => setNavOpen((o) => !o)}>
              Menu
            </button>
          </div>
          <nav id="admin-nav" className="a-nav" aria-label="Admin">
            {NAV.map(([href, label]) => (
              <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>
                {label}
              </Link>
            ))}
            <a href="/" target="_blank" rel="noopener">
              View website ↗
            </a>
            <button type="button" onClick={signOut}>
              Sign out
            </button>
          </nav>
        </aside>

        <div className="a-content">
          {status && (
            <div className={`a-status a-status--${status.kind}`} role="status">
              <span>{status.text}</span>
              {status.kind !== "busy" && (
                <button type="button" className="a-link" onClick={() => setStatus(null)}>
                  Dismiss
                </button>
              )}
            </div>
          )}
          <main className="a-main">{children}</main>
        </div>
      </div>
    </AdminContext.Provider>
  );
}

export function Centered({ children }) {
  return (
    <div className="admin a-center">
      <div className="card a-card">{children}</div>
    </div>
  );
}
