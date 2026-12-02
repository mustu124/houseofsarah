"use client";

import { useCallback, useEffect, useState } from "react";
import { slugify } from "@/lib/format";
import { deleteImages, uploadImage } from "@/lib/admin-images";

const toDraft = (c) => ({ ...c, image_url: c.image_url || "", position: String(c.position ?? 0) });

function validate(d, rows, selfId) {
  const slug = slugify(d.slug || d.name);
  if (!d.name.trim()) return { error: "Name is required." };
  if (!slug) return { error: "Slug is required." };
  if (rows.some((r) => r.slug === slug && r.id !== selfId)) return { error: `Another category already uses “${slug}”.` };
  return { row: { name: d.name.trim(), slug, position: Number(d.position) || 0, is_visible: Boolean(d.is_visible), image_url: d.image_url.trim() || null } };
}

/** Small upload button that fills an image URL field. */
function UploadButton({ sb, name, onUploaded, onError, disabled }) {
  const [busy, setBusy] = useState(false);
  return (
    <label className={`btn btn--ghost btn--sm${busy || disabled ? " is-busy" : ""}`} aria-disabled={busy || disabled}>
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic,image/heif" className="sr-only"
        disabled={busy || disabled}
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          setBusy(true);
          try {
            onUploaded(await uploadImage(sb, file, { folder: "categories", name }));
          } catch (err) {
            onError(err.message);
          }
          setBusy(false);
        }}
      />
      {busy ? "Uploading…" : "Upload"}
    </label>
  );
}

export default function CategoriesTab({ sb, publish, notify }) {
  const [rows, setRows] = useState(null); // saved rows from the DB (+ product count)
  const [drafts, setDrafts] = useState({}); // id -> editable copy
  const [busyId, setBusyId] = useState(null); // row being saved/deleted, or "new"
  const [rowErrors, setRowErrors] = useState({});
  const [productImages, setProductImages] = useState(new Set());

  const emptyNew = (n) => ({ name: "", slug: "", position: String(n + 1), is_visible: true, image_url: "" });
  const [add, setAdd] = useState(null);
  const [addSlugTouched, setAddSlugTouched] = useState(false);
  const [addError, setAddError] = useState("");

  const load = useCallback(async () => {
    const [c, p] = await Promise.all([
      sb.from("categories").select("*").order("position").order("name"),
      sb.from("products").select("category_id, images"),
    ]);
    if (c.error || p.error) return notify("error", (c.error || p.error).message);
    const data = c.data.map((cat) => ({ ...cat, count: p.data.filter((x) => x.category_id === cat.id).length }));
    setRows(data);
    setDrafts(Object.fromEntries(data.map((r) => [r.id, toDraft(r)])));
    setProductImages(new Set(p.data.flatMap((x) => x.images || [])));
    setAdd((a) => a || emptyNew(data.length));
  }, [sb, notify]);

  useEffect(() => {
    load();
  }, [load]);

  if (!rows) return <p className="a-hint">Loading categories…</p>;

  const setDraft = (id, k, v) => setDrafts((d) => ({ ...d, [id]: { ...d[id], [k]: v } }));
  const setRowError = (id, msg) => setRowErrors((e) => ({ ...e, [id]: msg }));
  const isDirty = (r) => {
    const d = drafts[r.id];
    return d && (d.name !== r.name || d.slug !== r.slug || String(r.position) !== d.position || d.is_visible !== r.is_visible || d.image_url !== (r.image_url || ""));
  };

  async function cleanupImage(oldUrl, newUrl) {
    // Delete a replaced uploaded card image, unless a product still uses it.
    if (oldUrl && oldUrl !== newUrl && !productImages.has(oldUrl)) await deleteImages(sb, [oldUrl]);
  }

  async function onAdd(e) {
    e.preventDefault();
    setAddError("");
    const { row, error } = validate(add, rows, null);
    if (error) return setAddError(error);
    setBusyId("new");
    const res = await sb.from("categories").insert(row);
    setBusyId(null);
    if (res.error) return setAddError(res.error.message);
    setAdd(emptyNew(rows.length + 1));
    setAddSlugTouched(false);
    await load();
    publish(`Added “${row.name}”`);
  }

  async function saveRow(r) {
    setRowError(r.id, "");
    const { row, error } = validate(drafts[r.id], rows, r.id);
    if (error) return setRowError(r.id, error);
    setBusyId(r.id);
    const res = await sb.from("categories").update(row).eq("id", r.id);
    if (res.error) {
      setBusyId(null);
      return setRowError(r.id, res.error.message);
    }
    await cleanupImage(r.image_url, row.image_url);
    setBusyId(null);
    await load();
    publish(`Saved “${row.name}”`);
  }

  async function deleteRow(r) {
    const msg =
      `Delete the category “${r.name}”?` +
      (r.count ? `\n\nIts ${r.count} product${r.count === 1 ? "" : "s"} will become uncategorised (they are not deleted).` : "\n\nNo products are in it.");
    if (!window.confirm(msg)) return;
    setBusyId(r.id);
    const res = await sb.from("categories").delete().eq("id", r.id);
    if (res.error) {
      setBusyId(null);
      return setRowError(r.id, res.error.message);
    }
    await cleanupImage(r.image_url, null);
    setBusyId(null);
    await load();
    publish(`Deleted “${r.name}”`);
  }

  const anyBusy = busyId !== null;

  return (
    <section>
      <div className="a-bar">
        <h1>Categories ({rows.length})</h1>
      </div>

      {/* ---------- Add ---------- */}
      <form className="card" onSubmit={onAdd}>
        <h2 className="a-h2">Add a category</h2>
        <div className="a-addgrid">
          <div className="field">
            <label htmlFor="new-name">Name</label>
            <input
              id="new-name"
              className="a-input"
              value={add.name}
              onChange={(e) => setAdd((a) => ({ ...a, name: e.target.value, slug: addSlugTouched ? a.slug : slugify(e.target.value) }))}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="new-slug">Slug</label>
            <input
              id="new-slug"
              className="a-input"
              value={add.slug}
              onChange={(e) => {
                setAddSlugTouched(true);
                setAdd((a) => ({ ...a, slug: e.target.value }));
              }}
              onBlur={() => setAdd((a) => ({ ...a, slug: slugify(a.slug) }))}
            />
          </div>
          <div className="field">
            <label htmlFor="new-pos">Position</label>
            <input id="new-pos" className="a-input" type="number" value={add.position} onChange={(e) => setAdd((a) => ({ ...a, position: e.target.value }))} />
          </div>
          <div className="field">
            <span>Visible</span>
            <label className="a-switch">
              <input type="checkbox" checked={add.is_visible} onChange={(e) => setAdd((a) => ({ ...a, is_visible: e.target.checked }))} /> Show in shop
            </label>
          </div>
        </div>
        <div className="field">
          <span>Image</span>
          <div className="a-inline-img">
            {add.image_url ? <img src={add.image_url} alt="" className="a-thumb" /> : <span className="a-thumb a-thumb--empty" />}
            <UploadButton sb={sb} name={add.slug || "category"} disabled={anyBusy} onUploaded={(url) => setAdd((a) => ({ ...a, image_url: url }))} onError={setAddError} />
            <input className="a-input" placeholder="or paste an image URL" value={add.image_url} onChange={(e) => setAdd((a) => ({ ...a, image_url: e.target.value }))} />
          </div>
        </div>
        {addError && (
          <p className="a-error" role="alert">
            {addError}
          </p>
        )}
        <button className="btn" disabled={anyBusy}>
          {busyId === "new" ? "Adding…" : "Add category"}
        </button>
      </form>

      {/* ---------- Edit in place ---------- */}
      <div className="a-table-wrap">
        <table className="a-table a-table--edit">
          <thead>
            <tr>
              <th>Image</th>
              <th>Name</th>
              <th>Slug</th>
              <th>Position</th>
              <th>Visible</th>
              <th>Products</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const d = drafts[r.id];
              const busy = busyId === r.id;
              return (
                <tr key={r.id} className={isDirty(r) ? "is-dirty" : ""}>
                  <td>
                    <div className="a-cell-img">
                      {d.image_url ? <img src={d.image_url} alt="" className="a-thumb" /> : <span className="a-thumb a-thumb--empty" />}
                      <div>
                        <UploadButton
                          sb={sb}
                          name={d.slug || "category"}
                          disabled={anyBusy}
                          onUploaded={(url) => setDraft(r.id, "image_url", url)}
                          onError={(m) => setRowError(r.id, m)}
                        />
                        <input
                          className="a-input a-input--sm"
                          aria-label={`Image URL for ${r.name}`}
                          value={d.image_url}
                          onChange={(e) => setDraft(r.id, "image_url", e.target.value)}
                        />
                      </div>
                    </div>
                  </td>
                  <td>
                    <input className="a-input" aria-label="Name" value={d.name} onChange={(e) => setDraft(r.id, "name", e.target.value)} disabled={busy} />
                  </td>
                  <td>
                    <input
                      className="a-input"
                      aria-label="Slug"
                      value={d.slug}
                      onChange={(e) => setDraft(r.id, "slug", e.target.value)}
                      onBlur={() => setDraft(r.id, "slug", slugify(d.slug))}
                      disabled={busy}
                    />
                  </td>
                  <td>
                    <input className="a-input a-input--num" type="number" aria-label="Position" value={d.position} onChange={(e) => setDraft(r.id, "position", e.target.value)} disabled={busy} />
                  </td>
                  <td>
                    <input type="checkbox" aria-label={`${r.name} visible`} checked={d.is_visible} onChange={(e) => setDraft(r.id, "is_visible", e.target.checked)} disabled={busy} />
                  </td>
                  <td>{r.count}</td>
                  <td className="a-actions">
                    <button type="button" className="btn btn--sm" onClick={() => saveRow(r)} disabled={anyBusy || !isDirty(r)}>
                      {busy ? "Saving…" : "Save"}
                    </button>
                    <button type="button" className="btn btn--sm btn--danger" onClick={() => deleteRow(r)} disabled={anyBusy}>
                      Delete
                    </button>
                    {rowErrors[r.id] && (
                      <p className="a-error" role="alert">
                        {rowErrors[r.id]}
                      </p>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="a-hint">Edit any cell, then press Save on that row. Rows with unsaved changes are highlighted.</p>
    </section>
  );
}
