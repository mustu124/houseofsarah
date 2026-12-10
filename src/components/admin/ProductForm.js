"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { formatINR, slugify } from "@/lib/format";
import { deleteImages } from "@/lib/admin-images";
import { CARE_INSTRUCTIONS, DEFAULT_SIZES } from "@/lib/seed";
import { useAdmin } from "./AdminShell";
import { ImageList } from "./ImageField";

const SIZE_OPTIONS = DEFAULT_SIZES; // XXS, XS, S, M, L, XL, XXL

const EMPTY = { name: "", slug: "", price_inr: "", category_id: "", position: "", description: "", is_active: true, is_new: true, sizes: SIZE_OPTIONS, images: [] };

/** One form for /admin/products/new (id = null) and /admin/products/[id]. */
export default function ProductForm({ id }) {
  const { sb, publish } = useAdmin();
  const router = useRouter();
  const isNew = !id;

  const [original, setOriginal] = useState(null); // as loaded from the DB
  const [d, setD] = useState(null); // draft
  const [categories, setCategories] = useState([]);
  const [others, setOthers] = useState([]); // other products' slugs + category images (for checks)
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [busy, setBusy] = useState(""); // "", "saving", "deleting"
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");

  // Photos uploaded in this visit but not saved yet; removed if the page is left unsaved.
  const unsaved = useRef([]);
  useEffect(
    () => () => {
      if (unsaved.current.length) deleteImages(sb, unsaved.current);
    },
    [sb]
  );

  useEffect(() => {
    (async () => {
      const [c, all, one] = await Promise.all([
        sb.from("categories").select("id, name, image_url").order("position"),
        sb.from("products").select("id, slug, position"),
        isNew ? Promise.resolve({ data: null }) : sb.from("products").select("*").eq("id", id).maybeSingle(),
      ]);
      const err = c.error || all.error || one.error;
      if (err) return setLoadError(err.message);
      if (!isNew && !one.data) return setLoadError("This product does not exist (it may have been deleted).");
      setCategories(c.data);
      setOthers(all.data.filter((p) => p.id !== id));
      const base = isNew
        ? { ...EMPTY, position: String(Math.max(0, ...all.data.map((p) => p.position || 0)) + 1) }
        : { ...one.data, price_inr: String(one.data.price_inr), position: String(one.data.position ?? 0), category_id: one.data.category_id || "" };
      setOriginal(base);
      setD(base);
    })();
  }, [sb, id, isNew]);

  if (loadError)
    return (
      <div className="card">
        <p className="a-error">{loadError}</p>
        <Link href="/admin/products" className="btn btn--ghost">
          Back to products
        </Link>
      </div>
    );
  if (!d) return <p className="a-hint">Loading…</p>;

  const set = (k, v) => setD((p) => ({ ...p, [k]: v }));
  const disabled = !!busy || uploading;

  function toggleSize(s) {
    const has = d.sizes.includes(s);
    // keep the XXS..XXL order
    set("sizes", has ? d.sizes.filter((x) => x !== s) : SIZE_OPTIONS.filter((x) => x === s || d.sizes.includes(x)));
  }

  async function save(e) {
    e.preventDefault();
    setError("");
    const slug = slugify(d.slug || d.name);
    const price = Number(d.price_inr);
    if (!d.name.trim()) return setError("Name is required.");
    if (!slug) return setError("Slug is required.");
    if (others.some((p) => p.slug === slug)) return setError(`Another product already uses the slug “${slug}”.`);
    if (d.price_inr === "" || !Number.isInteger(price) || price < 0) return setError("Price must be a whole number of rupees, e.g. 2999.");

    const row = {
      name: d.name.trim(),
      slug,
      price_inr: price,
      category_id: d.category_id || null,
      position: Number(d.position) || 0,
      description: d.description.trim(),
      is_active: d.is_active,
      is_new: d.is_new,
      sizes: d.sizes,
      images: d.images,
    };

    setBusy("saving");
    const res = isNew ? await sb.from("products").insert(row).select("id").single() : await sb.from("products").update(row).eq("id", id);
    if (res.error) {
      setBusy("");
      return setError(res.error.code === "23505" ? `The slug “${slug}” is already taken.` : res.error.message);
    }

    // Remove uploaded photos that were taken off this product (never repo images
    // or photos used as a category card).
    const keep = new Set([...row.images, ...categories.map((c) => c.image_url)]);
    // ...including photos uploaded in this visit and then removed with ✕ before saving.
    await deleteImages(sb, [...(original.images || []), ...unsaved.current].filter((u) => !keep.has(u)));
    unsaved.current = [];

    await publish(`Saved “${row.name}”`);
    setBusy("");
    if (isNew) router.replace(`/admin/products/${res.data.id}`);
    else {
      const saved = { ...d, ...row, price_inr: String(price), position: String(row.position), category_id: row.category_id || "" };
      setOriginal(saved);
      setD(saved);
    }
  }

  async function remove() {
    if (!window.confirm(`Delete “${original.name}” permanently?\n\nTo take it off the shop but keep it, untick “Visible in shop” instead.`)) return;
    setBusy("deleting");
    const res = await sb.from("products").delete().eq("id", id);
    if (res.error) {
      setBusy("");
      return setError(res.error.message);
    }
    const used = new Set(categories.map((c) => c.image_url));
    await deleteImages(sb, [...(original.images || []), ...d.images, ...unsaved.current].filter((u) => !used.has(u)));
    unsaved.current = [];
    await publish(`Deleted “${original.name}”`);
    router.replace("/admin/products");
  }

  return (
    <form onSubmit={save}>
      <div className="a-bar">
        <h1>{isNew ? "New product" : original.name}</h1>
        <Link href="/admin/products" className="btn btn--ghost">
          Back
        </Link>
        <button className="btn" disabled={disabled}>
          {busy === "saving" ? "Saving…" : uploading ? "Uploading…" : "Save"}
        </button>
      </div>

      <div className="card a-grid">
        <div>
          <div className="field">
            <label htmlFor="p-name">Name</label>
            <input
              id="p-name"
              className="a-input"
              value={d.name}
              required
              onChange={(e) => {
                const name = e.target.value;
                setD((p) => ({ ...p, name, slug: slugTouched ? p.slug : slugify(name) }));
              }}
            />
          </div>
          <div className="field">
            <label htmlFor="p-slug">Slug (web address)</label>
            <input
              id="p-slug"
              className="a-input"
              value={d.slug}
              onChange={(e) => {
                setSlugTouched(true);
                set("slug", e.target.value);
              }}
              onBlur={() => set("slug", slugify(d.slug))}
            />
            <small className="a-hint">/products/{slugify(d.slug) || "…"}</small>
          </div>
          <div className="a-row">
            <div className="field">
              <label htmlFor="p-price">Price (₹, whole rupees)</label>
              <input id="p-price" className="a-input" inputMode="numeric" value={d.price_inr} onChange={(e) => set("price_inr", e.target.value.replace(/\D/g, ""))} required />
              <small className="a-hint">{d.price_inr !== "" ? formatINR(d.price_inr) : " "}</small>
            </div>
            <div className="field">
              <label htmlFor="p-cat">Category</label>
              <select id="p-cat" className="a-input" value={d.category_id} onChange={(e) => set("category_id", e.target.value)}>
                <option value="">Uncategorised</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="a-row">
            <div className="field">
              <label htmlFor="p-pos">Position</label>
              <input id="p-pos" className="a-input" type="number" value={d.position} onChange={(e) => set("position", e.target.value)} />
              <small className="a-hint">Lower numbers show first.</small>
            </div>
            <div className="field">
              <span>Status</span>
              <label className="a-switch">
                <input type="checkbox" checked={d.is_active} onChange={(e) => set("is_active", e.target.checked)} /> Visible in shop
              </label>
              <label className="a-switch">
                <input type="checkbox" checked={d.is_new} onChange={(e) => set("is_new", e.target.checked)} /> New arrival
              </label>
            </div>
          </div>
          <div className="field">
            <label htmlFor="p-desc">Product details</label>
            <textarea
              id="p-desc"
              className="a-input"
              rows={7}
              value={d.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder={`Silhouette & Fit: …\nCare Instructions: ${CARE_INSTRUCTIONS}\nColour: …`}
              aria-describedby="p-desc-hint"
            />
            <small className="a-hint" id="p-desc-hint">
              One point per line, written as <b>Label: text</b>, usually <b>Silhouette &amp; Fit</b>, <b>Care Instructions</b> and <b>Colour</b>. The label shows in bold on the
              product page.
              {!/^\s*care instructions\s*:/im.test(d.description) && (
                <>
                  {" "}
                  Please add a <b>Care Instructions:</b> line.{" "}
                  <button type="button" className="a-link" onClick={() => set("description", `${d.description.trim()}\nCare Instructions: ${CARE_INSTRUCTIONS}`.trim())}>
                    Add the standard one
                  </button>
                </>
              )}
              {!/^\s*colour\s*:/im.test(d.description) && <> Please add a <b>Colour:</b> line.</>}
            </small>
          </div>
          <div className="field">
            <span id="sizes-label">Sizes</span>
            <div className="a-sizes" role="group" aria-labelledby="sizes-label">
              {SIZE_OPTIONS.map((s) => (
                <button key={s} type="button" aria-pressed={d.sizes.includes(s)} className={`a-size${d.sizes.includes(s) ? " is-on" : ""}`} onClick={() => toggleSize(s)}>
                  {s}
                </button>
              ))}
            </div>
            <small className="a-hint">{d.sizes.length ? `Shoppers choose from: ${d.sizes.join(", ")}` : "No sizes: shoppers won't be asked for one."}</small>
          </div>
        </div>

        <div>
          <div className="field">
            <span>Photos</span>
          </div>
          <ImageList
            sb={sb}
            images={d.images}
            name={slugify(d.slug || d.name) || "product"}
            onBusyChange={setUploading}
            onChange={(images, added) => {
              set("images", images);
              if (added) unsaved.current.push(...added);
            }}
          />
        </div>
      </div>

      {error && (
        <p className="a-error" role="alert">
          {error}
        </p>
      )}

      <div className="a-bar">
        {!isNew && (
          <button type="button" className="btn btn--danger" onClick={remove} disabled={disabled}>
            {busy === "deleting" ? "Deleting…" : "Delete product"}
          </button>
        )}
        <span style={{ flex: 1 }} />
        <button className="btn" disabled={disabled}>
          {busy === "saving" ? "Saving…" : uploading ? "Uploading…" : "Save"}
        </button>
      </div>
    </form>
  );
}
