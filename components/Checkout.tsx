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
        <h2>Terima kasih, {sent.order.customer.name.split(" ")[0]}.</h2>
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

  return (
    <div className="checkout">
      <form
        className="checkout-form"
        onSubmit={async (e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const g = (k: string) => String(f.get(k) || "").trim();
          const order: OrderRequest = {
            ref: newOrderRef(),
            createdAt: new Date().toISOString(),
            customer: { name: g("name"), email: g("email"), phone: g("phone") },
            shipping: { address: g("address"), city: g("city"), province: g("province"), postcode: g("postcode"), country: g("country") },
            notes: g("notes"),
            lines,
            subtotal,
          };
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
        }}
      >
        <fieldset>
          <legend>Your details</legend>
          <label className="field span-2">
            <span>
              Full name <em>*</em>
            </span>
            <input name="name" type="text" required minLength={2} autoComplete="name" />
          </label>
          <label className="field">
            <span>
              Email <em>*</em>
            </span>
            <input name="email" type="email" required autoComplete="email" />
          </label>
          <label className="field">
            <span>WhatsApp / phone</span>
            <input name="phone" type="tel" autoComplete="tel" placeholder="+62…" />
          </label>
        </fieldset>

        <fieldset>
          <legend>Where should it go?</legend>
          <label className="field span-2">
            <span>
              Street address <em>*</em>
            </span>
            <input name="address" type="text" required autoComplete="street-address" />
          </label>
          <label className="field">
            <span>
              City <em>*</em>
            </span>
            <input name="city" type="text" required autoComplete="address-level2" />
          </label>
          <label className="field">
            <span>Province / state</span>
            <input name="province" type="text" autoComplete="address-level1" />
          </label>
          <label className="field">
            <span>Postcode</span>
            <input name="postcode" type="text" autoComplete="postal-code" />
          </label>
          <label className="field">
            <span>
              Country <em>*</em>
            </span>
            <input name="country" type="text" required defaultValue="Indonesia" autoComplete="country-name" />
          </label>
        </fieldset>

        <fieldset>
          <legend>Anything else?</legend>
          <label className="field span-2">
            <span>Notes</span>
            <textarea name="notes" rows={4} placeholder="A date you need it by, gift wrapping, questions about custom tiles…" />
          </label>
        </fieldset>

        <div className="how-pay">
          <strong>What happens next</strong>
          <ol>
            <li>We get your order request{SITE.contact.whatsapp ? " on WhatsApp" : SITE.contact.email ? " by email" : ""}.</li>
            <li>We reply with the final price, shipping cost and timing.</li>
            <li>You confirm and pay. Nothing is charged before that.</li>
          </ol>
        </div>

        <button className="btn btn-block" type="submit" disabled={sending}>
          {sending ? "Preparing…" : SITE.contact.whatsapp ? "Continue to WhatsApp" : "Send order request"}
        </button>
      </form>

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
        <Link className="drawer-link" href="/cart">
          Edit order
        </Link>
      </aside>
    </div>
  );
}
