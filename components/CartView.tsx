"use client";

import Link from "next/link";
import { formatPrice, priceLabel } from "@/lib/format";
import { useCart } from "./CartProvider";
import { QtyStepper } from "./QtyStepper";

export function CartView() {
  const { lines, ready, setQty, remove, subtotal, count } = useCart();

  if (!ready) return <div className="empty-state" aria-busy="true" />;
  if (!lines.length)
    return (
      <div className="empty-state">
        <h2>Your order is empty.</h2>
        <p>Start with the full set, or browse the tiles first.</p>
        <div className="sent-actions">
          <Link className="btn" href="/shop/nusantara-set">
            Shop the set
          </Link>
          <Link className="btn btn-outline" href="/tiles">
            See the tiles
          </Link>
        </div>
      </div>
    );

  return (
    <div className="cart-page">
      <ul className="cart-lines">
        {lines.map((l) => (
          <li key={l.key} className="line">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="line-img" src={l.image} alt="" width={80} height={112} />
            <div className="line-body">
              <p className="line-title">{l.title}</p>
              {l.detail && <p className="line-detail">{l.detail}</p>}
              <div className="line-row">
                <QtyStepper value={l.qty} min={0} onChange={(n) => setQty(l.key, n)} label={`Quantity of ${l.title}`} size="sm" />
                <span className="line-price">{l.unitPrice != null ? formatPrice(l.unitPrice * l.qty) : priceLabel(null)}</span>
              </div>
            </div>
            <button type="button" className="line-remove" onClick={() => remove(l.key)} aria-label={`Remove ${l.title}`}>
              ×
            </button>
          </li>
        ))}
      </ul>
      <aside className="summary">
        <h2>Summary</h2>
        <div className="summary-row">
          <span>Items</span>
          <span>{count}</span>
        </div>
        <div className="summary-row">
          <span>Shipping</span>
          <span>Confirmed on reply</span>
        </div>
        <div className="summary-row summary-total">
          <span>Subtotal</span>
          <span>{subtotal != null ? formatPrice(subtotal) : "Confirmed on reply"}</span>
        </div>
        <p className="summary-note">Checkout opens WhatsApp with your order filled in. We reply there with the final price, shipping and how to pay. Nothing is charged yet.</p>
        <Link className="btn btn-block" href="/checkout">
          Checkout
        </Link>
        <Link className="drawer-link" href="/shop">
          Keep shopping
        </Link>
      </aside>
    </div>
  );
}
