"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { formatINR } from "@/lib/format";
import { useCart } from "./CartProvider";
import { CloseIcon } from "./Icons";
import CartLines from "./CartLines";

export default function CartDrawer() {
  const { items, subtotal, isOpen, close } = useCart();
  const closeBtn = useRef(null);
  const opener = useRef(null);

  // Keyboard users: focus the close button on open, return focus to the bag icon on close.
  useEffect(() => {
    if (isOpen) {
      opener.current = document.activeElement;
      const t = setTimeout(() => closeBtn.current?.focus(), 60);
      return () => clearTimeout(t);
    }
    if (opener.current && document.contains(opener.current)) opener.current.focus();
    opener.current = null;
  }, [isOpen]);

  return (
    <>
      <div className={`drawer-backdrop${isOpen ? " is-open" : ""}`} onClick={close} aria-hidden="true" />
      <aside className={`drawer drawer--right${isOpen ? " is-open" : ""}`} aria-label="Shopping bag" aria-hidden={!isOpen} inert={!isOpen ? true : undefined}>
        <div className="drawer__head">
          <span className="drawer__title">Your bag</span>
          <button ref={closeBtn} className="icon-btn" aria-label="Close bag" onClick={close}>
            <CloseIcon />
          </button>
        </div>
        <div className="drawer__body">
          {items.length === 0 ? (
            <div className="empty">
              <p>Your bag is empty.</p>
              <Link href="/shop" className="btn" onClick={close}>
                Continue shopping
              </Link>
            </div>
          ) : (
            <CartLines onNavigate={close} />
          )}
        </div>
        {items.length > 0 && (
          <div className="drawer__foot">
            <div className="cart-total">
              <span>Subtotal</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            <Link href="/cart" className="btn btn--block" onClick={close}>
              View bag &amp; order
            </Link>
          </div>
        )}
      </aside>
    </>
  );
}
