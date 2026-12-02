import { IMAGE_BUCKET } from "./supabase";

/*
 * Admin image uploads (browser only).
 *  1. Decode the chosen file in the browser.
 *  2. Resize on a canvas so the longest side is at most `maxSide` (default 1200px).
 *  3. Export as WebP at quality 0.8.
 *  4. Upload ONLY that WebP to the public "media" bucket
 *     (cacheControl 1 year, upsert false: every file gets a new unique name).
 * The original file is never uploaded.
 */
export const MAX_SIDE = 1200;
export const WEBP_QUALITY = 0.8;

const ACCEPTED = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif", "image/gif", "image/avif"];

export async function compressToWebp(file, { maxSide = MAX_SIDE, quality = WEBP_QUALITY } = {}) {
  if (file.type && !ACCEPTED.includes(file.type)) {
    throw new Error(`"${file.name}" is not a photo (${file.type}). Use JPG, PNG or WebP.`);
  }
  let bitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error(
      `Could not read "${file.name}". If it is an iPhone HEIC photo, export it as JPG first (or use Safari, which can read HEIC).`
    );
  }
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const w = Math.max(1, Math.round(bitmap.width * scale));
  const h = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close?.();

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", quality));
  // Some browsers silently fall back to PNG when they can't encode WebP.
  if (!blob || blob.type !== "image/webp") {
    throw new Error("This browser cannot create WebP images. Please use Chrome, Edge or Firefox to upload photos.");
  }
  return blob;
}

/** Resize + convert + upload. Returns the public URL. Throws an Error with a readable message. */
export async function uploadImage(sb, file, { folder = "products", name = "img", maxSide = MAX_SIDE } = {}) {
  const blob = await compressToWebp(file, { maxSide });
  const safe = String(name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "img";
  const path = `${folder}/${safe}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}.webp`;
  const { error } = await sb.storage.from(IMAGE_BUCKET).upload(path, blob, {
    contentType: "image/webp",
    cacheControl: "31536000",
    upsert: false,
  });
  if (error) {
    const msg = /row-level security|unauthori|403/i.test(error.message)
      ? "you are not allowed to upload (are you signed in as an admin?)"
      : /exceeded|too large|413/i.test(error.message)
      ? "the file is too large even after compression"
      : error.message;
    throw new Error(`Upload of "${file.name}" failed: ${msg}`);
  }
  return sb.storage.from(IMAGE_BUCKET).getPublicUrl(path).data.publicUrl;
}

/** Storage path for a URL in our bucket, or null for anything else (e.g. /products/*.webp in the repo). */
export function storagePath(url) {
  const marker = `/storage/v1/object/public/${IMAGE_BUCKET}/`;
  const i = String(url || "").indexOf(marker);
  return i === -1 ? null : decodeURIComponent(url.slice(i + marker.length));
}

/** Remove uploaded files that are no longer used. Ignores images that ship with the site. */
export async function deleteImages(sb, urls) {
  const paths = [...new Set(urls.map(storagePath).filter(Boolean))];
  if (!paths.length) return;
  const { error } = await sb.storage.from(IMAGE_BUCKET).remove(paths);
  if (error) console.warn("Could not delete old images:", error.message);
}
