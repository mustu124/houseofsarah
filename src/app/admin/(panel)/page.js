"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAdmin } from "@/components/admin/AdminShell";

// head: true -> Supabase returns only the count, no rows (tiny egress).
async function count(sb, table, filter) {
  let q = sb.from(table).select("id", { count: "exact", head: true });
  if (filter) q = filter(q);
  const { count: n, error } = await q;
  if (error) throw error;
  return n ?? 0;
}

export default function AdminDashboard() {
  const { sb, publish, notify } = useAdmin();
  const [stats, setStats] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    Promise.all([
      count(sb, "products"),
      count(sb, "products", (q) => q.eq("is_active", false)),
      count(sb, "categories"),
      count(sb, "categories", (q) => q.eq("is_visible", false)),
      count(sb, "homepage_sections"),
      count(sb, "homepage_sections", (q) => q.eq("is_visible", false)),
    ])
      .then(([p, ph, c, ch, s, sh]) => setStats({ products: [p, ph], categories: [c, ch], sections: [s, sh] }))
      .catch((e) => notify("error", e.message));
  }, [sb, notify]);

  async function refresh() {
    setBusy(true);
    await publish("Refresh requested");
    setBusy(false);
  }

  const tiles = [
    ["Products", "products", "/admin/products"],
    ["Categories", "categories", "/admin/categories"],
    ["Homepage sections", "sections", "/admin/homepage"],
  ];

  return (
    <section>
      <div className="a-bar">
        <h1>Dashboard</h1>
      </div>

      <div className="a-stats">
        {tiles.map(([label, key, href]) => (
          <Link key={key} href={href} className="card a-stat">
            <span className="a-stat__num">{stats ? stats[key][0] : "…"}</span>
            <span className="a-stat__label">{label}</span>
            {stats && stats[key][1] > 0 && <span className="a-hint">{stats[key][1]} hidden</span>}
          </Link>
        ))}
      </div>

      <div className="card">
        <h2 className="a-h2">Refresh website</h2>
        <p className="a-hint">
          Every save updates the website automatically. Use this if a change doesn’t show up, or after editing data directly in Supabase.
        </p>
        <button type="button" className="btn" onClick={refresh} disabled={busy}>
          {busy ? "Refreshing…" : "Refresh website now"}
        </button>
      </div>
    </section>
  );
}
