"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { formatINR } from "@/lib/format";

/** /admin/products: search, table, instant toggles. Editing happens on /admin/products/[id]. */
export default function ProductsTab({ sb, publish, notify }) {
  const [products, setProducts] = useState(null);
  const [categories, setCategories] = useState([]);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(null); // `${id}:${field}` while a toggle saves

  const load = useCallback(async () => {
    const [p, c] = await Promise.all([
      sb.from("products").select("id, name, slug, price_inr, category_id, images, is_active, is_new, position").order("position").order("created_at"),
      sb.from("categories").select("id, name").order("position"),
    ]);
    if (p.error || c.error) return notify("error", (p.error || c.error).message);
    setProducts(p.data);
    setCategories(c.data);
  }, [sb, notify]);

  useEffect(() => {
    load();
  }, [load]);

  async function toggle(p, field) {
    const value = !p[field];
    setBusy(`${p.id}:${field}`);
    setProducts((list) => list.map((x) => (x.id === p.id ? { ...x, [field]: value } : x))); // optimistic
    const { error } = await sb.from("products").update({ [field]: value }).eq("id", p.id);
    setBusy(null);
    if (error) {
      setProducts((list) => list.map((x) => (x.id === p.id ? { ...x, [field]: !value } : x))); // undo
      return notify("error", `Could not update “${p.name}”: ${error.message}`);
    }
    const what = field === "is_active" ? (value ? "is now visible" : "is now hidden") : value ? "is marked new" : "is no longer marked new";
    publish(`“${p.name}” ${what}`);
  }

  if (!products) return <p className="a-hint">Loading products…</p>;

  const catName = (id) => categories.find((c) => c.id === id)?.name || "Uncategorised";
  const q = query.trim().toLowerCase();
  const shown = q ? products.filter((p) => `${p.name} ${p.slug} ${catName(p.category_id)}`.toLowerCase().includes(q)) : products;

  return (
    <section>
      <div className="a-bar">
        <h1>Products ({products.length})</h1>
        <input className="a-input a-search" type="search" placeholder="Search products…" aria-label="Search products" value={query} onChange={(e) => setQuery(e.target.value)} />
        <Link href="/admin/products/new" className="btn">
          + New product
        </Link>
      </div>

      <div className="a-table-wrap">
        <table className="a-table">
          <thead>
            <tr>
              <th />
              <th>Name</th>
              <th>Price</th>
              <th>Category</th>
              <th>Active</th>
              <th>New</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {shown.map((p) => (
              <tr key={p.id} className={p.is_active ? "" : "is-muted"}>
                <td>{p.images?.[0] ? <img className="a-thumb" src={p.images[0]} alt="" loading="lazy" /> : <span className="a-thumb a-thumb--empty" />}</td>
                <td>
                  <strong>{p.name}</strong>
                  <div className="a-hint">/products/{p.slug}</div>
                </td>
                <td>{formatINR(p.price_inr)}</td>
                <td>{catName(p.category_id)}</td>
                <td>
                  <Toggle on={p.is_active} busy={busy === `${p.id}:is_active`} disabled={!!busy} label={`${p.name} active`} onClick={() => toggle(p, "is_active")} />
                </td>
                <td>
                  <Toggle on={p.is_new} busy={busy === `${p.id}:is_new`} disabled={!!busy} label={`${p.name} new arrival`} onClick={() => toggle(p, "is_new")} />
                </td>
                <td>
                  <Link href={`/admin/products/${p.id}`} className="btn btn--ghost btn--sm">
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 && <p className="a-hint" style={{ padding: 16 }}>No products match “{query}”.</p>}
      </div>
    </section>
  );
}

function Toggle({ on, busy, disabled, label, onClick }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className={`a-toggle${on ? " is-on" : ""}${busy ? " is-busy" : ""}`} onClick={onClick} disabled={disabled}>
      <span />
    </button>
  );
}
