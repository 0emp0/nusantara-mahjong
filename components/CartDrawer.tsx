"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { priceLabel, formatPrice } from "@/lib/format";
import { useCart } from "./CartProvider";
import { QtyStepper } from "./QtyStepper";

export function CartDrawer() {
  const { lines, drawerOpen, closeDrawer, setQty, remove, subtotal, count } = useCart();
  const dialog = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (drawerOpen && !d.open) d.showModal();
    if (!drawerOpen && d.open) d.close();
  }, [drawerOpen]);

  useEffect(() => closeDrawer(), [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <dialog
      ref={dialog}
      className="drawer"
      aria-labelledby="drawer-title"
      onClose={closeDrawer}
      onClick={(e) => {
        if (e.target === dialog.current) closeDrawer();
      }}
    >
      <div className="drawer-panel">
        <header className="drawer-head">
          <h2 id="drawer-title">Your order</h2>
          <span className="drawer-count">{count ? `${count} item${count === 1 ? "" : "s"}` : ""}</span>
          <button type="button" className="drawer-close" onClick={closeDrawer} aria-label="Close">
            ×
          </button>
        </header>

        {lines.length === 0 ? (
          <div className="drawer-empty">
            <p>Nothing here yet.</p>
            <Link className="btn" href="/shop">
              Browse the shop
            </Link>
          </div>
        ) : (
          <>
            <ul className="drawer-lines">
              {lines.map((l) => (
                <li key={l.key} className="line">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="line-img" src={l.image} alt="" width={60} height={84} loading="lazy" />
                  <div className="line-body">
                    <p className="line-title">{l.title}</p>
                    {l.detail && <p className="line-detail">{l.detail}</p>}
                    <div className="line-row">
                      <QtyStepper size="sm" value={l.qty} min={0} onChange={(n) => setQty(l.key, n)} label={`Quantity of ${l.title}`} />
                      <span className="line-price">{l.unitPrice != null ? formatPrice(l.unitPrice * l.qty) : priceLabel(null)}</span>
                    </div>
                  </div>
                  <button type="button" className="line-remove" onClick={() => remove(l.key)} aria-label={`Remove ${l.title}`}>
                    ×
                  </button>
                </li>
              ))}
            </ul>
            <footer className="drawer-foot">
              <div className="drawer-total">
                <span>Subtotal</span>
                <strong>{subtotal != null ? formatPrice(subtotal) : "Confirmed on reply"}</strong>
              </div>
              <p className="drawer-note">
                Checkout opens WhatsApp with your order filled in. We reply there with the final price, shipping and how to pay. Nothing is charged yet.
              </p>
              <Link className="btn btn-block" href="/checkout">
                Checkout
              </Link>
              <Link className="drawer-link" href="/cart">
                View full order
              </Link>
            </footer>
          </>
        )}
      </div>
    </dialog>
  );
}
