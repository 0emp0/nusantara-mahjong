"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { newOrderRef, type OrderRequest } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { mailtoLink, orderMessage, sendToWebhook, whatsappLink } from "@/lib/order-message";
import { SITE } from "@/lib/site";
import { useCart } from "./CartProvider";

const LAST_ORDER = "nm-last-order";
type Sent = { order: OrderRequest; text: string };

/* Checkout leaves the site for WhatsApp. Coming back (the back button, or the
   tab left open) the cart is empty, so show this session's order again rather
   than "nothing to check out". */
const noSubscribe = () => () => {};
function readLast() {
  try {
    return sessionStorage.getItem(LAST_ORDER);
  } catch {
    return null;
  }
}
function parseLast(raw: string | null): Sent | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw);
    return v?.order?.ref && typeof v.text === "string" ? v : null;
  } catch {
    return null;
  }
}

export function Checkout() {
  const { lines, ready, subtotal, clear } = useCart();
  const [sending, setSending] = useState(false);
  const [justSent, setSent] = useState<Sent | null>(null);
  const [copied, setCopied] = useState(false);
  const last = useSyncExternalStore(noSubscribe, readLast, () => null);
  const sent = justSent ?? (ready && !lines.length ? parseLast(last) : null);

  if (sent) {
    const wa = whatsappLink(sent.text);
    const mail = mailtoLink(`Order request ${sent.order.ref}`, sent.text);
    return (
      <div className="sent">
        <p className="eyebrow">Order request ready</p>
        <h2>Terima kasih.</h2>
        <p className="sent-ref">{sent.order.ref}</p>
        <p>
          {wa
            ? "WhatsApp should have opened with your order filled in. Press send there. If it didn’t open, use the button below."
            : mail
              ? "Your email app should have opened with the order filled in. Press send there. If it didn’t open, use a button below."
              : "Copy the order below and send it to us."}{" "}
          We’ll reply with the final price, shipping and how to pay.
        </p>
        {wa && <p className="sent-to">Our WhatsApp: +{SITE.contact.whatsapp}</p>}
        <pre>{sent.text}</pre>
        <div className="sent-actions">
          {wa && (
            <a className="btn" href={wa} target="_blank" rel="noreferrer">
              Send on WhatsApp
            </a>
          )}
          {!wa && mail && (
            <a className="btn" href={mail}>
              Send by email
            </a>
          )}
          <button
            type="button"
            className="btn btn-outline"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(sent.text);
                setCopied(true);
              } catch {}
            }}
          >
            {copied ? "Copied" : "Copy order"}
          </button>
        </div>
        <Link href="/" className="drawer-link">
          Back to the home page
        </Link>
      </div>
    );
  }

  if (!ready) return <div className="empty-state" aria-busy="true" />;
  if (!lines.length)
    return (
      <div className="empty-state">
        <h2>Nothing to check out yet.</h2>
        <Link className="btn" href="/shop">
          Browse the shop
        </Link>
      </div>
    );

  const send = async () => {
    const order: OrderRequest = { ref: newOrderRef(), createdAt: new Date().toISOString(), lines, subtotal };
    setSending(true);
    await sendToWebhook({ type: "order", ...order });
    const text = orderMessage(order);
    try {
      sessionStorage.setItem(LAST_ORDER, JSON.stringify({ order, text }));
    } catch {}
    setSent({ order, text });
    clear();
    setSending(false);
    scrollTo({ top: 0 });
    const go = whatsappLink(text) ?? mailtoLink(`Order request ${order.ref}`, text);
    if (go) window.location.href = go;
  };

  return (
    <div className="checkout">
      <aside className="summary">
        <h2>Your order</h2>
        <ul className="summary-lines">
          {lines.map((l) => (
            <li key={l.key}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={l.image} alt="" width={44} height={60} />
              <span>
                {l.title}
                {l.detail && (
                  <>
                    <br />
                    <small className="q">{l.detail}</small>
                  </>
                )}
              </span>
              <span className="q">× {l.qty}</span>
            </li>
          ))}
        </ul>
        <div className="summary-row">
          <span>Shipping</span>
          <span>Confirmed on reply</span>
        </div>
        <div className="summary-row summary-total">
          <span>Subtotal</span>
          <span>{subtotal != null ? formatPrice(subtotal) : "Confirmed on reply"}</span>
        </div>
        <button className="btn btn-block" type="button" onClick={send} disabled={sending}>
          {sending ? "Preparing…" : SITE.contact.whatsapp ? "Continue to WhatsApp" : "Send order request"}
        </button>
        <Link className="drawer-link" href="/cart">
          Edit order
        </Link>
      </aside>
    </div>
  );
}
