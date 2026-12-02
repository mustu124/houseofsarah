"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { buildOrderMessage, formatINR, whatsappUrl } from "@/lib/format";
import { useCart } from "./CartProvider";
import { WhatsAppIcon } from "./Icons";

const MIN_QTY = 1;
const MAX_QTY = 20;

/**
 * Interactive part of the buy box: size, quantity, Add to bag, Order on
 * WhatsApp, View bag, plus the fixed Add-to-bag bar on mobile.
 * Everything stays in the browser; no network requests.
 */
export default function AddToCart({ product, whatsappNumber, greeting, sizeChartUrl }) {
  const { add } = useCart();
  const sizes = product.sizes || [];
  const [size, setSize] = useState(sizes.length === 1 ? sizes[0] : "");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [msg, setMsg] = useState("");
  const sizesRef = useRef(null);
  const timer = useRef(null);

  useEffect(() => {
    return () => clearTimeout(timer.current);
  }, []);

  const needsSize = sizes.length > 0 && !size;

  function askForSize() {
    setMsg("Please choose a size.");
    sizesRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    sizesRef.current?.querySelector("button")?.focus({ preventScroll: true });
  }

  function onAdd() {
    if (needsSize) return askForSize();
    add(product, size, qty);
    setMsg("");
    setAdded(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 2000);
  }

  const waHref = whatsappUrl(
    whatsappNumber,
    buildOrderMessage({ items: [{ name: product.name, price: product.price, qty, size }], greeting })
  );

  const addLabel = added ? "Added to bag ✓" : "Add to bag";

  return (
    <div className="buy">
      {sizes.length > 0 && (
        <>
          <div className="pdp__label">
            <span id="size-label">Size{size ? `: ${size}` : ""}</span>
            <a href={sizeChartUrl || "/size-guide"} className="text-btn" target={sizeChartUrl ? "_blank" : undefined} rel="noopener">
              View size chart
            </a>
          </div>
          <div className="sizes" role="radiogroup" aria-labelledby="size-label" ref={sizesRef}>
            {sizes.map((s) => (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={size === s}
                className={`size-btn${size === s ? " is-active" : ""}`}
                onClick={() => {
                  setSize(s);
                  setMsg("");
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </>
      )}

      <div className="pdp__label">
        <span id="qty-label">Quantity</span>
      </div>
      <div className="qty qty--lg" role="group" aria-labelledby="qty-label">
        <button type="button" aria-label="Decrease quantity" disabled={qty <= MIN_QTY} onClick={() => setQty((q) => Math.max(MIN_QTY, q - 1))}>
          −
        </button>
        <span aria-live="polite">{qty}</span>
        <button type="button" aria-label="Increase quantity" disabled={qty >= MAX_QTY} onClick={() => setQty((q) => Math.min(MAX_QTY, q + 1))}>
          +
        </button>
      </div>

      <div className="pdp__actions">
        <button type="button" className={`btn btn--block${added ? " is-added" : ""}`} onClick={onAdd} aria-live="polite">
          {addLabel}
        </button>
        {waHref && (
          <a
            className="btn btn--ghost btn--block"
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => {
              if (needsSize) {
                e.preventDefault();
                askForSize();
              }
            }}
          >
            <WhatsAppIcon /> Order on WhatsApp
          </a>
        )}
        <Link href="/cart" className="text-btn pdp__viewbag">
          View bag
        </Link>
      </div>
      <p className="pdp__note" role="status">
        {msg}
      </p>

      {/* Mobile only: fixed bar so Add to bag is always reachable */}
      <div className="buybar">
        <div className="buybar__info">
          <span className="buybar__name">{product.name}</span>
          <span>
            {formatINR(product.price)}
            {size ? ` · ${size}` : ""}
          </span>
        </div>
        <button type="button" className={`btn${added ? " is-added" : ""}`} onClick={onAdd}>
          {addLabel}
        </button>
      </div>
    </div>
  );
}
