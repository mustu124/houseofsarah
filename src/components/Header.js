"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useCart } from "./CartProvider";
import { BagIcon, CloseIcon, MenuIcon } from "./Icons";
import { HELP_LINKS } from "@/lib/links";

/**
 * Announcement bar (if set) + sticky header: menu button (mobile), centred
 * logo (or the script wordmark when no logo is set), bag with item count.
 * Desktop: category nav row. Mobile: the same links in a slide-down panel.
 */
export default function Header({ categories, logoUrl, brandName, announcement }) {
  const pathname = usePathname();
  const { count, ready, open: openCart, isOpen: cartOpen, close: closeCart } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuBtn = useRef(null);
  const wasOpen = useRef(false);

  // Keyboard users: move focus into the menu when it opens, back to the button when it closes.
  useEffect(() => {
    if (menuOpen) {
      const t = setTimeout(() => document.querySelector("#mobile-menu a")?.focus(), 60);
      wasOpen.current = true;
      return () => clearTimeout(t);
    }
    if (wasOpen.current) {
      wasOpen.current = false;
      if (document.activeElement?.closest?.("#mobile-menu") || document.activeElement === document.body) menuBtn.current?.focus();
    }
  }, [menuOpen]);

  const links = [{ href: "/shop", label: "Shop all" }, ...categories.map((c) => ({ href: `/category/${c.slug}`, label: c.name }))];

  // Close menu and bag on navigation.
  useEffect(() => {
    setMenuOpen(false);
    closeCart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const anyOpen = menuOpen || cartOpen;
  useEffect(() => {
    if (!anyOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        closeCart();
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [anyOpen, closeCart]);

  return (
    <>
      {announcement && <div className="announce">{announcement}</div>}
      <header className={`header${menuOpen ? " is-menu-open" : ""}`}>
        <div className="wrap header__bar">
          <div className="header__left">
            <button
              ref={menuBtn}
              className="icon-btn menu-btn"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen((o) => !o)}
            >
              {menuOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
          <Link href="/" className="logo" aria-label={`${brandName}, home`}>
            {logoUrl ? <img src={logoUrl} alt={brandName} width="700" height="395" decoding="async" /> : <span className="wordmark">{brandName}</span>}
          </Link>
          <div className="header__right">
            <button className="icon-btn" aria-label={`Open bag, ${count} ${count === 1 ? "item" : "items"}`} onClick={openCart}>
              <BagIcon />
              {ready && count > 0 && <span className="cart-count">{count}</span>}
            </button>
          </div>
        </div>

        <nav aria-label="Categories" className="nav-row">
          <ul className="nav wrap">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} aria-current={pathname === l.href ? "page" : undefined}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav id="mobile-menu" className="mobile-menu" aria-label="Menu" inert={!menuOpen ? true : undefined}>
          <ul className="mobile-nav wrap">
            <li>
              <Link href="/">Home</Link>
            </li>
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} aria-current={pathname === l.href ? "page" : undefined}>
                  {l.label}
                </Link>
              </li>
            ))}
            {HELP_LINKS.map((l) => (
              <li key={l.href} className="mobile-nav__help">
                <Link href={l.href}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <div className={`menu-backdrop${menuOpen ? " is-open" : ""}`} onClick={() => setMenuOpen(false)} aria-hidden="true" />
    </>
  );
}
