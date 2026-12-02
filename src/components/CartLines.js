"use client";

import Link from "next/link";
import { formatINR } from "@/lib/format";
import { MAX_QTY, useCart } from "./CartProvider";

/** Bag lines: image, name, size, unit price, quantity stepper, remove. */
export default function CartLines({ onNavigate }) {
  const { items, setQty, remove } = useCart();

  return (
    <ul className="cart-lines">
      {items.map((i) => (
        <li className="cart-line" key={i.key}>
          {/* Products no longer for sale are not linked (their page is gone). */}
          {i.available ? (
            <Link prefetch={false} href={`/products/${i.slug}`} className="cart-line__img" onClick={onNavigate} tabIndex={-1} aria-hidden="true">
              {i.image && <img src={i.image} alt="" width="76" height="101" loading="lazy" decoding="async" />}
            </Link>
          ) : (
            <span className="cart-line__img">{i.image && <img src={i.image} alt="" width="76" height="101" loading="lazy" decoding="async" />}</span>
          )}
          <div>
            {i.available ? (
              <Link prefetch={false} href={`/products/${i.slug}`} className="cart-line__name" onClick={onNavigate}>
                {i.name}
              </Link>
            ) : (
              <span className="cart-line__name">{i.name}</span>
            )}
            <div className="cart-line__meta">
              {i.size && <span>Size: {i.size}</span>}
              <span>{formatINR(i.price)}</span>
            </div>
            {i.available ? (
              <div className="qty" role="group" aria-label={`Quantity of ${i.name}`}>
                <button type="button" aria-label="Decrease quantity" disabled={i.qty <= 1} onClick={() => setQty(i.key, i.qty - 1)}>
                  −
                </button>
                <span aria-live="polite">{i.qty}</span>
                <button type="button" aria-label="Increase quantity" disabled={i.qty >= MAX_QTY} onClick={() => setQty(i.key, i.qty + 1)}>
                  +
                </button>
              </div>
            ) : (
              <p className="hint">No longer available. It will not be included in your order.</p>
            )}
          </div>
          <div className="cart-line__right">
            <span>{i.available ? formatINR(i.price * i.qty) : ""}</span>
            <button type="button" className="text-btn" onClick={() => remove(i.key)} aria-label={`Remove ${i.name}${i.size ? `, size ${i.size}` : ""}`}>
              Remove
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
