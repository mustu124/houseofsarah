"use client";

import Link from "next/link";
import { buildOrderMessage, formatINR, whatsappUrl } from "@/lib/format";
import { useCart } from "./CartProvider";
import CartLines from "./CartLines";
import { WhatsAppIcon } from "./Icons";

/**
 * /cart contents. Checkout = one WhatsApp message with the whole bag.
 * Nothing about the order is stored anywhere except this browser.
 */
export default function CartView({ whatsappNumber, greeting, freeGiftThreshold }) {
  const { items, available, subtotal, ready } = useCart();

  // Before localStorage is read, render a neutral placeholder (matches the server HTML).
  if (!ready) return <p className="empty">Loading your bag…</p>;

  if (items.length === 0) {
    return (
      <div className="empty">
        <p>Your bag is empty.</p>
        <Link href="/shop" className="btn">
          Continue shopping
        </Link>
      </div>
    );
  }

  const total = subtotal; // shipping is confirmed on WhatsApp, so nothing is added here
  const message = buildOrderMessage({ items: available, greeting });
  const href = available.length ? whatsappUrl(whatsappNumber, message) : null;
  const gift = Number(freeGiftThreshold) > 0 ? Number(freeGiftThreshold) : null;

  return (
    <div className="cart-page">
      <div>
        <CartLines />
        <p style={{ marginTop: 20 }}>
          <Link href="/shop" className="text-btn">
            Continue shopping
          </Link>
        </p>
      </div>

      <aside className="panel" aria-label="Order summary">
        {gift && (
          <p className="gift-note">
            {subtotal >= gift ? "Your order qualifies for a free gift." : `Add ${formatINR(gift - subtotal)} more to receive a free gift.`}
          </p>
        )}

        <dl className="summary">
          <div>
            <dt>Subtotal</dt>
            <dd>{formatINR(subtotal)}</dd>
          </div>
          <div>
            <dt>Shipping</dt>
            <dd>Confirmed on WhatsApp</dd>
          </div>
          <div className="summary__total">
            <dt>Total</dt>
            <dd>{formatINR(total)}</dd>
          </div>
        </dl>

        {href ? (
          <a className="btn btn--block" href={href} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon /> Place order on WhatsApp
          </a>
        ) : (
          <button type="button" className="btn btn--block" disabled aria-describedby="order-status">
            <WhatsAppIcon /> Place order on WhatsApp
          </button>
        )}
        {!whatsappUrl(whatsappNumber) && (
          <p className="hint" id="order-status">
            Ordering is not set up yet.
          </p>
        )}
        <p className="hint">
          There is no payment on this website. Your bag is sent to us as one WhatsApp message, and we confirm availability and payment there.
        </p>
      </aside>
    </div>
  );
}
