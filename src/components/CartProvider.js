"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

/*
 * The cart lives ONLY in this browser (localStorage). Nothing is sent to a
 * server; checkout is one WhatsApp message.
 *
 * Stored line: { id, slug, name, price, image, size, qty }
 * A line is identified by product id + size; adding the same product and
 * size again merges into that line.
 */
const STORAGE_KEY = "hos_cart_v1";
export const MAX_QTY = 20;

const CartContext = createContext(null);

export const lineKey = (id, size) => `${id}::${size || ""}`;

function readStorage() {
  try {
    const raw = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(raw)) return [];
    return raw
      .filter((l) => l && typeof l.id === "string" && Number.isInteger(l.qty) && l.qty > 0)
      .map((l) => ({ ...l, qty: Math.min(MAX_QTY, l.qty) }));
  } catch {
    return [];
  }
}

function writeStorage(lines) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  } catch {
    /* storage full or blocked: the cart still works for this visit */
  }
}

/**
 * `catalog` is the published product list baked into the static page
 * ([{ id, slug, name, price, image }]). It keeps names and prices current and
 * marks lines whose product is no longer for sale. No network requests.
 */
export function CartProvider({ catalog, children }) {
  const [stored, setStored] = useState([]);
  // false until localStorage has been read. Counts are only rendered after
  // this, so server HTML and the first client render match (no hydration mismatch).
  const [ready, setReady] = useState(false);
  const [isOpen, setOpen] = useState(false);

  useEffect(() => {
    setStored(readStorage());
    setReady(true);
    const onStorage = (e) => {
      if (e.key === STORAGE_KEY) setStored(readStorage());
    };
    window.addEventListener("storage", onStorage); // keep other tabs in sync
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const update = useCallback((fn) => {
    setStored((prev) => {
      const next = fn(prev);
      writeStorage(next);
      return next;
    });
  }, []);

  const byId = useMemo(() => new Map(catalog.map((p) => [p.id, p])), [catalog]);

  const items = useMemo(
    () =>
      stored.map((line) => {
        const p = byId.get(line.id);
        return {
          ...line,
          key: lineKey(line.id, line.size),
          slug: p?.slug || line.slug,
          name: p?.name || line.name,
          price: p ? p.price : line.price,
          image: p?.image || line.image,
          available: Boolean(p),
        };
      }),
    [stored, byId]
  );

  const available = useMemo(() => items.filter((i) => i.available), [items]);
  const count = available.reduce((n, i) => n + i.qty, 0);
  const subtotal = available.reduce((n, i) => n + i.qty * i.price, 0);

  /** Add qty of a product in a size; merges with an existing line. */
  const add = useCallback(
    (product, size, qty = 1) => {
      update((prev) => {
        const k = lineKey(product.id, size);
        const found = prev.find((l) => lineKey(l.id, l.size) === k);
        if (found) return prev.map((l) => (l === found ? { ...l, qty: Math.min(MAX_QTY, l.qty + qty) } : l));
        return [
          ...prev,
          {
            id: product.id,
            slug: product.slug,
            name: product.name,
            price: product.price,
            image: product.images?.[0] || product.image || "",
            size: size || "",
            qty: Math.max(1, Math.min(MAX_QTY, qty)),
          },
        ];
      });
    },
    [update]
  );

  /** Set a line's quantity. 0 (or less) removes the line. */
  const setQty = useCallback(
    (key, qty) => {
      update((prev) =>
        prev
          .map((l) => (lineKey(l.id, l.size) === key ? { ...l, qty: Math.min(MAX_QTY, qty) } : l))
          .filter((l) => l.qty > 0)
      );
    },
    [update]
  );

  const remove = useCallback((key) => setQty(key, 0), [setQty]);
  const clear = useCallback(() => update(() => []), [update]);
  const open = useCallback(() => setOpen(true), []);
  const close = useCallback(() => setOpen(false), []);

  const value = { items, available, count, subtotal, ready, isOpen, open, close, add, setQty, remove, clear };
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
