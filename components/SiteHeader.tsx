"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Brand } from "./Brand";
import { useCart } from "./CartProvider";

export const NAV = [
  { href: "/shop", label: "Shop" },
  { href: "/tiles", label: "The tiles" },
  { href: "/custom", label: "Custom" },
  { href: "/story", label: "Story" },
  { href: "/faq", label: "FAQ" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { count, ready, openDrawer } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const overHero = pathname === "/";

  useEffect(() => {
    const on = () => setScrolled(scrollY > 24);
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);

  // close the mobile menu on navigation (adjusting state during render, not in an effect)
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setMenu(false);
  }

  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", menu);
    if (!menu) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [menu]);

  const solid = scrolled || !overHero || menu;

  return (
    <>
    <header className={`nav ${solid ? "is-solid" : ""}`}>
      <Brand />
      <nav className="nav-links" aria-label="Main">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} aria-current={pathname.startsWith(n.href) ? "page" : undefined}>
            {n.label}
          </Link>
        ))}
      </nav>
      <div className="nav-actions">
        <button type="button" className="cart-btn" onClick={openDrawer} aria-label={`Open your order${ready && count ? `, ${count} items` : ""}`}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 7h12l-1.2 12.2a2 2 0 0 1-2 1.8H9.2a2 2 0 0 1-2-1.8L6 7Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M9 9V6a3 3 0 0 1 6 0v3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <span className="cart-label">Order</span>
          {ready && count > 0 && <span className="cart-count">{count}</span>}
        </button>
        <Link className="btn btn-small nav-cta" href="/shop/nusantara-set">
          Shop the set
        </Link>
        <button
          type="button"
          className={`menu-btn ${menu ? "is-open" : ""}`}
          aria-expanded={menu}
          aria-controls="mobile-menu"
          aria-label={menu ? "Close menu" : "Open menu"}
          onClick={() => setMenu((m) => !m)}
        >
          <span />
          <span />
        </button>
      </div>
    </header>

      {/* outside <header>: its backdrop-filter would otherwise trap this fixed panel inside the 70px bar */}
      <div id="mobile-menu" className={`mobile-menu ${menu ? "is-open" : ""}`} hidden={!menu}>
        <nav aria-label="Mobile">
          {[{ href: "/", label: "Home" }, ...NAV, { href: "/contact", label: "Contact" }].map((n) => (
            <Link key={n.href} href={n.href} aria-current={pathname === n.href ? "page" : undefined}>
              {n.label}
            </Link>
          ))}
        </nav>
        <Link className="btn btn-block" href="/shop/nusantara-set">
          Shop the set
        </Link>
      </div>
    </>
  );
}
