"use client";

import { useState } from "react";
import { uploadImage } from "@/lib/admin-images";

const ACCEPT = "image/jpeg,image/png,image/webp,image/heic,image/heif";

/**
 * Ordered photo list: upload many at once, reorder with ← →, remove with ✕.
 * The first photo is the main image. onChange(images, newlyUploaded?)
 */
export function ImageList({ sb, images, onChange, name, folder = "products", onBusyChange }) {
  const [busy, setBusy] = useState("");
  const [errors, setErrors] = useState([]);

  async function onFiles(e) {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;
    setErrors([]);
    onBusyChange?.(true);
    const added = [];
    const failed = [];
    for (let i = 0; i < files.length; i++) {
      setBusy(`Resizing and uploading ${i + 1} of ${files.length}…`);
      try {
        added.push(await uploadImage(sb, files[i], { folder, name }));
      } catch (err) {
        failed.push(err.message);
      }
    }
    setBusy("");
    onBusyChange?.(false);
    setErrors(failed);
    if (added.length) onChange([...images, ...added], added);
  }

  const move = (i, d) => {
    const next = [...images];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };

  return (
    <div>
      <div className="a-images">
        {images.map((src, i) => (
          <div className="a-image" key={src}>
            <img src={src} alt={`Photo ${i + 1}`} />
            {i === 0 && <span className="a-image__tag">Main</span>}
            <div className="a-image__tools">
              <button type="button" disabled={i === 0 || !!busy} onClick={() => move(i, -1)} aria-label={`Move photo ${i + 1} left`}>
                ←
              </button>
              <button type="button" disabled={!!busy} onClick={() => onChange(images.filter((_, j) => j !== i))} aria-label={`Remove photo ${i + 1}`}>
                ✕
              </button>
              <button type="button" disabled={i === images.length - 1 || !!busy} onClick={() => move(i, 1)} aria-label={`Move photo ${i + 1} right`}>
                →
              </button>
            </div>
          </div>
        ))}
        <label className={`a-image a-image--add${busy ? " is-busy" : ""}`}>
          <input type="file" accept={ACCEPT} multiple onChange={onFiles} className="sr-only" disabled={!!busy} />
          <span>{busy ? "Uploading…" : "+ Add photos"}</span>
        </label>
      </div>
      {busy && (
        <p className="a-hint" role="status">
          {busy}
        </p>
      )}
      {errors.length > 0 && (
        <ul className="a-error" role="alert">
          {errors.map((m, i) => (
            <li key={i}>{m}</li>
          ))}
        </ul>
      )}
      <p className="a-hint">You can choose several photos at once. They are resized to 1200px and converted to WebP before upload. The first photo is the main one.</p>
    </div>
  );
}

/** Single image (category card, logo, hero…). */
export function SingleImage({ sb, value, onChange, folder, name, maxSide, label, onBusyChange }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onFile(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    onBusyChange?.(true);
    setError("");
    try {
      onChange(await uploadImage(sb, file, { folder, name, maxSide }));
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
    onBusyChange?.(false);
  }

  return (
    <div className="field">
      <span>{label}</span>
      <div className="a-single">
        {value ? <img src={value} alt="" /> : <div className="a-single__empty">No image</div>}
        <div>
          <label className={`btn btn--ghost${busy ? " is-busy" : ""}`} aria-disabled={busy}>
            <input type="file" accept={ACCEPT} onChange={onFile} className="sr-only" disabled={busy} />
            {busy ? "Uploading…" : value ? "Replace" : "Upload"}
          </label>
          <input className="a-input" style={{ marginTop: 8 }} value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder="or paste an image URL" disabled={busy} />
        </div>
      </div>
      {error && (
        <p className="a-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
