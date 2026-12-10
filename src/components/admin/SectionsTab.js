"use client";

import { useCallback, useEffect, useState } from "react";
import { deleteImages } from "@/lib/admin-images";
import { MAX_GALLERY_IMAGES, MAX_REVIEWS, normalizeConfig, safeHref, SECTION_TYPES, sectionSummary, TYPE_KEYS } from "@/lib/sections";
import { ImageList, SingleImage } from "./ImageField";

/*
 * /admin/homepage: edits homepage_sections.
 * Forms are generated from the field definitions in src/lib/sections.js.
 * Every save goes through normalizeConfig(): known fields only, no HTML,
 * safe links, product_grid limit clamped to 1..12.
 */

const imageUrls = (type, config) =>
  (SECTION_TYPES[type]?.fields || [])
    .filter((f) => f.kind === "image" || f.kind === "images")
    .flatMap((f) => (f.kind === "images" ? config?.[f.key] || [] : [config?.[f.key]]))
    .filter(Boolean);

export default function SectionsTab({ sb, publish, notify }) {
  const [rows, setRows] = useState(null);
  const [categories, setCategories] = useState([]);
  const [newType, setNewType] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [busy, setBusy] = useState(null); // row id (or "add") while saving

  const load = useCallback(async () => {
    const [s, c] = await Promise.all([
      sb.from("homepage_sections").select("*").order("position").order("id"),
      sb.from("categories").select("name, slug").order("position"),
    ]);
    if (s.error || c.error) return notify("error", (s.error || c.error).message);
    setRows(s.data);
    setCategories(c.data);
  }, [sb, notify]);

  useEffect(() => {
    load();
  }, [load]);

  if (!rows) return <p className="a-hint">Loading homepage sections…</p>;

  const anyBusy = busy !== null;
  const label = (type) => SECTION_TYPES[type]?.label || `Unknown type: ${type}`;

  async function addSection() {
    if (!newType) return;
    const def = SECTION_TYPES[newType];
    const config = normalizeConfig(newType, def.defaults);
    const position = rows.reduce((m, r) => Math.max(m, r.position || 0), 0) + 1;
    setBusy("add");
    const { data, error } = await sb
      .from("homepage_sections")
      .insert({ type: newType, title: sectionSummary(newType, config) || null, config, position, is_visible: true })
      .select("id")
      .single();
    setBusy(null);
    if (error) return notify("error", `Could not add the section: ${error.message}`);
    setNewType("");
    await load();
    setEditingId(data.id); // open it straight away
    publish(`Added a “${def.label}” section`);
  }

  /** Swap position values with the neighbouring row. */
  async function move(index, dir) {
    const a = rows[index];
    const b = rows[index + dir];
    if (!a || !b) return;
    // If two rows share a position, swapping would change nothing: use list order instead.
    let pa = a.position;
    let pb = b.position;
    if (pa === pb) {
      pa = index + 1;
      pb = index + dir + 1;
    }
    setBusy(a.id);
    const [r1, r2] = await Promise.all([
      sb.from("homepage_sections").update({ position: pb }).eq("id", a.id),
      sb.from("homepage_sections").update({ position: pa }).eq("id", b.id),
    ]);
    setBusy(null);
    const err = r1.error || r2.error;
    if (err) return notify("error", `Could not move the section: ${err.message}`);
    await load();
    publish(`Moved “${label(a.type)}” ${dir < 0 ? "up" : "down"}`);
  }

  async function toggleVisible(r) {
    setBusy(r.id);
    const { error } = await sb.from("homepage_sections").update({ is_visible: !r.is_visible }).eq("id", r.id);
    setBusy(null);
    if (error) return notify("error", error.message);
    await load();
    publish(`${r.is_visible ? "Hid" : "Showed"} “${label(r.type)}”`);
  }

  async function remove(r) {
    const name = sectionSummary(r.type, r.config) || label(r.type);
    if (!window.confirm(`Remove the section “${name}” from the homepage?\n\nThis cannot be undone. To keep it for later, use Hide instead.`)) return;
    setBusy(r.id);
    const { error } = await sb.from("homepage_sections").delete().eq("id", r.id);
    if (error) {
      setBusy(null);
      return notify("error", error.message);
    }
    await deleteImages(sb, imageUrls(r.type, r.config));
    setBusy(null);
    if (editingId === r.id) setEditingId(null);
    await load();
    publish(`Removed “${name}”`);
  }

  return (
    <section>
      <div className="a-bar">
        <h1>Homepage</h1>
      </div>

      <div className="card a-addrow">
        <label htmlFor="new-type" className="sr-only">
          Section type
        </label>
        <select id="new-type" className="a-input" value={newType} onChange={(e) => setNewType(e.target.value)} disabled={anyBusy}>
          <option value="">Choose a section type…</option>
          {TYPE_KEYS.map((k) => (
            <option key={k} value={k}>
              {SECTION_TYPES[k].label}
            </option>
          ))}
        </select>
        <button type="button" className="btn" onClick={addSection} disabled={!newType || anyBusy}>
          {busy === "add" ? "Adding…" : "Add"}
        </button>
        <span className="a-hint">New sections start with sensible defaults and are added at the bottom.</span>
      </div>

      {rows.length === 0 && <p className="a-hint">No sections yet. The homepage shows a “being set up” message until you add one.</p>}

      <ol className="a-sections">
        {rows.map((r, i) => {
          const editing = editingId === r.id;
          const summary = sectionSummary(r.type, normalizeConfig(r.type, r.config, r.title) || {});
          return (
            <li key={r.id} className={`card a-section${r.is_visible ? "" : " is-hidden"}${editing ? " is-editing" : ""}`}>
              <div className="a-section__row">
                <div className="a-section__arrows">
                  <button type="button" className="btn btn--ghost btn--sm" aria-label="Move up" disabled={i === 0 || anyBusy} onClick={() => move(i, -1)}>
                    ↑
                  </button>
                  <button type="button" className="btn btn--ghost btn--sm" aria-label="Move down" disabled={i === rows.length - 1 || anyBusy} onClick={() => move(i, 1)}>
                    ↓
                  </button>
                </div>
                <div className="a-section__name">
                  <strong>{label(r.type)}</strong>
                  {summary && <span className="a-hint"> · {summary}</span>}
                  {!r.is_visible && <span className="a-pill a-pill--warn">Hidden</span>}
                </div>
                <div className="a-actions">
                  <button type="button" className="btn btn--ghost btn--sm" onClick={() => toggleVisible(r)} disabled={anyBusy}>
                    {r.is_visible ? "Hide" : "Show"}
                  </button>
                  <button type="button" className="btn btn--ghost btn--sm" onClick={() => setEditingId(editing ? null : r.id)} disabled={anyBusy || !SECTION_TYPES[r.type]} aria-expanded={editing}>
                    {editing ? "Close" : "Edit"}
                  </button>
                  <button type="button" className="btn btn--danger btn--sm" onClick={() => remove(r)} disabled={anyBusy}>
                    Remove
                  </button>
                </div>
              </div>

              {editing && (
                <SectionForm
                  key={r.id}
                  sb={sb}
                  row={r}
                  categories={categories}
                  disabled={anyBusy}
                  onCancel={() => setEditingId(null)}
                  onSave={async (config) => {
                    setBusy(r.id);
                    const { error } = await sb
                      .from("homepage_sections")
                      .update({ config, title: sectionSummary(r.type, config) || null })
                      .eq("id", r.id);
                    if (error) {
                      setBusy(null);
                      return error.message;
                    }
                    // Remove uploaded images this section no longer uses.
                    const kept = new Set(imageUrls(r.type, config));
                    await deleteImages(sb, imageUrls(r.type, r.config).filter((u) => !kept.has(u)));
                    setBusy(null);
                    setEditingId(null);
                    await load();
                    publish(`Saved “${sectionSummary(r.type, config) || label(r.type)}”`);
                    return null;
                  }}
                />
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** List of reviews: each has the review text and an optional name. Add, edit, reorder, remove. */
function ReviewsField({ label, value, onChange, disabled, idPrefix }) {
  const update = (i, k, v) => onChange(value.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  const move = (i, d) => {
    const next = [...value];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };
  return (
    <fieldset className="field a-grid__full a-reviews">
      <legend>{label}</legend>
      {value.length === 0 && <p className="a-hint">No reviews yet. The section stays hidden on the website until one is added.</p>}
      <ol className="a-reviews__list">
        {value.map((r, i) => (
          <li key={i} className="a-reviews__item">
            <div className="field">
              <label htmlFor={`${idPrefix}-${i}-text`}>Review {i + 1}</label>
              <textarea id={`${idPrefix}-${i}-text`} className="a-input" rows={4} value={r.text} onChange={(e) => update(i, "text", e.target.value)} disabled={disabled} />
            </div>
            <div className="field">
              <label htmlFor={`${idPrefix}-${i}-name`}>Customer name (optional)</label>
              <input id={`${idPrefix}-${i}-name`} className="a-input" value={r.name} onChange={(e) => update(i, "name", e.target.value)} disabled={disabled} />
            </div>
            <div className="a-actions">
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => move(i, -1)} disabled={disabled || i === 0} aria-label={`Move review ${i + 1} up`}>
                ↑
              </button>
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => move(i, 1)} disabled={disabled || i === value.length - 1} aria-label={`Move review ${i + 1} down`}>
                ↓
              </button>
              <button type="button" className="btn btn--danger btn--sm" onClick={() => onChange(value.filter((_, j) => j !== i))} disabled={disabled}>
                Remove review {i + 1}
              </button>
            </div>
          </li>
        ))}
      </ol>
      <button type="button" className="btn btn--ghost btn--sm" onClick={() => onChange([...value, { text: "", name: "" }])} disabled={disabled || value.length >= MAX_REVIEWS}>
        + Add a review
      </button>
      <small className="a-hint">Empty reviews are dropped when you save. Up to {MAX_REVIEWS}.</small>
    </fieldset>
  );
}

/** Inline form generated from the type's field definitions. */
function SectionForm({ sb, row, categories, disabled, onCancel, onSave }) {
  const def = SECTION_TYPES[row.type];
  const [c, setC] = useState(() => normalizeConfig(row.type, row.config, row.title));
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setC((p) => ({ ...p, [k]: v }));

  async function submit(e) {
    e.preventDefault();
    setError("");
    // Reject links we would silently drop, so the owner knows why.
    for (const f of def.fields.filter((x) => x.kind === "href")) {
      if (c[f.key] && !safeHref(c[f.key])) {
        return setError(`“${f.label}” must be a page on this site (like /shop), or start with https://, mailto: or tel:.`);
      }
    }
    setSaving(true);
    const err = await onSave(normalizeConfig(row.type, c));
    setSaving(false);
    if (err) setError(err);
  }

  const off = disabled || saving || uploading;

  return (
    // noValidate: out-of-range numbers are clamped on save (1..12) instead of blocking the form.
    <form className="a-section__form" onSubmit={submit} noValidate>
      {def.hint && <p className="a-hint">{def.hint}</p>}
      <div className="a-grid">
        {def.fields.map((f) => {
          const id = `${row.id}-${f.key}`;
          const v = c[f.key];
          if (f.kind === "image")
            return (
              <SingleImage
                key={f.key}
                sb={sb}
                label={f.label}
                value={v}
                onChange={(url) => set(f.key, url)}
                folder="site"
                name={`${row.type}-${f.key}`}
                maxSide={f.maxSide}
                onBusyChange={setUploading}
              />
            );
          if (f.kind === "images")
            return (
              <div className="field a-grid__full" key={f.key}>
                <span>{f.label}</span>
                <ImageList
                  sb={sb}
                  images={v || []}
                  onChange={(list) => set(f.key, list.slice(0, MAX_GALLERY_IMAGES))}
                  folder="site"
                  name={`${row.type}-${f.key}`}
                  onBusyChange={setUploading}
                />
                <small className="a-hint">Up to {MAX_GALLERY_IMAGES} photos. Tall (portrait) photos look best; they are shown cropped to 3:4.</small>
              </div>
            );
          if (f.kind === "reviews")
            return <ReviewsField key={f.key} label={f.label} value={v || []} onChange={(list) => set(f.key, list)} disabled={off} idPrefix={id} />;
          if (f.kind === "select")
            return (
              <div className="field" key={f.key}>
                <label htmlFor={id}>{f.label}</label>
                <select id={id} className="a-input" value={v} onChange={(e) => set(f.key, e.target.value)} disabled={off}>
                  {f.options.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
            );
          if (f.kind === "textarea")
            return (
              <div className="field" key={f.key}>
                <label htmlFor={id}>{f.label}</label>
                <textarea id={id} className="a-input" rows={5} value={v} onChange={(e) => set(f.key, e.target.value)} disabled={off} />
              </div>
            );
          if (f.kind === "lines")
            return (
              <div className="field" key={f.key}>
                <label htmlFor={id}>{f.label}</label>
                <textarea id={id} className="a-input" rows={6} value={(v || []).join("\n")} onChange={(e) => set(f.key, e.target.value.split("\n"))} disabled={off} />
                <small className="a-hint">Each line becomes one item.</small>
              </div>
            );
          if (f.kind === "number")
            return (
              <div className="field" key={f.key}>
                <label htmlFor={id}>{f.label}</label>
                <input id={id} className="a-input a-input--num" type="number" min={f.min} max={f.max} value={v} onChange={(e) => set(f.key, e.target.value)} disabled={off} />
                <small className="a-hint">Saved between {f.min} and {f.max}.</small>
              </div>
            );
          if (f.kind === "source")
            return (
              <div className="field" key={f.key}>
                <label htmlFor={id}>{f.label}</label>
                <select id={id} className="a-input" value={v} onChange={(e) => set(f.key, e.target.value)} disabled={off}>
                  <option value="all">All products</option>
                  <option value="new">New arrivals</option>
                  {categories.map((cat) => (
                    <option key={cat.slug} value={cat.slug}>
                      Category: {cat.name}
                    </option>
                  ))}
                  {v !== "all" && v !== "new" && !categories.some((cat) => cat.slug === v) && <option value={v}>Category: {v} (not found)</option>}
                </select>
                <small className="a-hint">A “View all” link is shown when a category is chosen.</small>
              </div>
            );
          return (
            <div className="field" key={f.key}>
              <label htmlFor={id}>{f.label}</label>
              <input id={id} className="a-input" value={v} placeholder={f.placeholder || ""} onChange={(e) => set(f.key, e.target.value)} disabled={off} />
              {f.kind === "href" && <small className="a-hint">A page on this site (e.g. /shop or /category/sets), or a full https:// link.</small>}
            </div>
          );
        })}
      </div>
      {error && (
        <p className="a-error" role="alert">
          {error}
        </p>
      )}
      <div className="a-bar">
        <button type="button" className="btn btn--ghost" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
        <button className="btn" disabled={off}>
          {saving ? "Saving…" : uploading ? "Uploading…" : "Save"}
        </button>
      </div>
    </form>
  );
}
