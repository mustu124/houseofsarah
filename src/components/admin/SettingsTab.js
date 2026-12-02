"use client";

import { useEffect, useState } from "react";
import { defaultSettings } from "@/lib/seed";
import { formatINR, waDigits } from "@/lib/format";
import { deleteImages } from "@/lib/admin-images";
import { SingleImage } from "./ImageField";

const TEXT_FIELDS = ["brand_name", "logo_url", "whatsapp_number", "whatsapp_greeting", "currency_symbol", "announcement", "footer_text", "contact_hours", "contact_email", "contact_phone", "instagram_url", "size_chart_url"];

export default function SettingsTab({ sb, publish, notify }) {
  const [original, setOriginal] = useState(null);
  const [s, setS] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    sb.from("site_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) return notify("error", error.message);
        const row = { ...defaultSettings, ...(data || {}) };
        for (const k of TEXT_FIELDS) row[k] = row[k] ?? "";
        row.free_gift_threshold = row.free_gift_threshold ?? "";
        setOriginal(row);
        setS(row);
      });
  }, [sb, notify]);

  if (!s) return <p className="a-hint">Loading settings…</p>;

  const set = (k, v) => setS((p) => ({ ...p, [k]: v }));
  const text = (k) => ({ className: "a-input", value: s[k], onChange: (e) => set(k, e.target.value) });

  async function save(e) {
    e.preventDefault();
    const nullable = (v) => (String(v || "").trim() ? String(v).trim() : null);
    const gift = Number(s.free_gift_threshold);
    const row = {
      id: 1,
      brand_name: s.brand_name.trim() || "House of Sarah",
      logo_url: nullable(s.logo_url),
      whatsapp_number: waDigits(s.whatsapp_number),
      whatsapp_greeting: s.whatsapp_greeting.trim() || "Hello!",
      currency_symbol: s.currency_symbol.trim() || "₹",
      announcement: nullable(s.announcement),
      free_gift_threshold: Number.isInteger(gift) && gift > 0 ? gift : null,
      footer_text: nullable(s.footer_text),
      contact_hours: nullable(s.contact_hours),
      contact_email: nullable(s.contact_email),
      contact_phone: nullable(s.contact_phone),
      instagram_url: nullable(s.instagram_url),
      size_chart_url: nullable(s.size_chart_url),
    };
    setBusy(true);
    const { error } = await sb.from("site_settings").upsert(row);
    setBusy(false);
    if (error) return notify("error", error.message);
    // Remove replaced uploads from Storage (repo images like /brand/logo.webp are never touched).
    const replaced = ["logo_url", "size_chart_url"].filter((k) => original[k] && original[k] !== row[k]).map((k) => original[k]);
    await deleteImages(sb, replaced);
    const next = { ...row };
    for (const k of TEXT_FIELDS) next[k] = next[k] ?? "";
    next.free_gift_threshold = next.free_gift_threshold ?? "";
    setOriginal(next);
    setS(next);
    publish("Settings saved");
  }

  const digits = waDigits(s.whatsapp_number);

  return (
    <form className="card" onSubmit={save}>
      <div className="a-bar">
        <h1>Settings</h1>
        <button className="btn" disabled={busy}>
          {busy ? "Saving…" : "Save & publish"}
        </button>
      </div>

      <fieldset className="a-fieldset">
        <legend>Ordering</legend>
        <div className="a-row">
          <label className="field">
            <span>WhatsApp number for orders (with country code)</span>
            <input {...text("whatsapp_number")} placeholder="e.g. 91 XXXXX XXXXX" />
            <small className="a-hint">{digits ? `Orders go to wa.me/${digits}` : "Required: checkout stays disabled until this is set."}</small>
          </label>
          <label className="field">
            <span>WhatsApp greeting</span>
            <input {...text("whatsapp_greeting")} />
            <small className="a-hint">First line of every order message.</small>
          </label>
        </div>
        <div className="a-row">
          <label className="field">
            <span>Free gift above (₹, optional)</span>
            <input className="a-input" inputMode="numeric" value={s.free_gift_threshold} onChange={(e) => set("free_gift_threshold", e.target.value.replace(/[^\d]/g, ""))} />
            <small className="a-hint">
              {Number(s.free_gift_threshold) > 0 ? `The bag shows progress towards ${formatINR(s.free_gift_threshold)}.` : "Leave empty if you don't offer a free gift."}
            </small>
          </label>
          <label className="field">
            <span>Currency symbol</span>
            <input {...text("currency_symbol")} style={{ maxWidth: 80 }} />
            <small className="a-hint">Prices are in rupees (INR).</small>
          </label>
        </div>
      </fieldset>

      <fieldset className="a-fieldset">
        <legend>Brand</legend>
        <label className="field">
          <span>Brand name</span>
          <input {...text("brand_name")} />
        </label>
        <label className="field">
          <span>Announcement bar</span>
          <input {...text("announcement")} />
          <small className="a-hint">Leave empty to hide the bar.</small>
        </label>
        <div className="a-row">
          <SingleImage sb={sb} label="Logo" value={s.logo_url} onChange={(v) => set("logo_url", v)} folder="site" name="logo" maxSide={800} />
          <SingleImage sb={sb} label="Size chart image" value={s.size_chart_url} onChange={(v) => set("size_chart_url", v)} folder="site" name="size-chart" maxSide={1200} />
        </div>
      </fieldset>

      <fieldset className="a-fieldset">
        <legend>Footer &amp; contact</legend>
        <label className="field">
          <span>Footer text (about)</span>
          <textarea {...text("footer_text")} rows={3} />
        </label>
        <label className="field">
          <span>Opening hours</span>
          <textarea {...text("contact_hours")} rows={2} placeholder="e.g. Mon to Sat, 11am to 7pm" />
        </label>
        <div className="a-row">
          <label className="field">
            <span>Phone</span>
            <input {...text("contact_phone")} />
          </label>
          <label className="field">
            <span>Email</span>
            <input {...text("contact_email")} type="email" />
          </label>
        </div>
        <label className="field">
          <span>Instagram link</span>
          <input {...text("instagram_url")} placeholder="https://instagram.com/…" />
        </label>
        <small className="a-hint">Empty fields are hidden on the site.</small>
      </fieldset>

      <div className="a-bar">
        <span />
        <button className="btn" disabled={busy}>
          {busy ? "Saving…" : "Save & publish"}
        </button>
      </div>
    </form>
  );
}
