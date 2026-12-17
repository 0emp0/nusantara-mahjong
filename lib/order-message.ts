import type { OrderRequest } from "./cart";
import { formatPrice } from "./format";
import { ORDER_WEBHOOK, SITE } from "./site";

/** Plain-text order summary used for the WhatsApp / email hand-off. */
export function orderMessage(o: OrderRequest) {
  const lines = o.lines.map((l) => {
    const price = l.unitPrice != null ? ` — ${formatPrice(l.unitPrice * l.qty)}` : "";
    return `• ${l.qty} × ${l.title}${l.detail ? ` (${l.detail})` : ""}${price}`;
  });
  const ship = [o.shipping.address, o.shipping.city, o.shipping.province, o.shipping.postcode, o.shipping.country]
    .filter(Boolean)
    .join(", ");
  return [
    `Order request ${o.ref} — ${SITE.brand}`,
    "",
    ...lines,
    "",
    o.subtotal != null ? `Subtotal: ${formatPrice(o.subtotal)} (shipping to be confirmed)` : "Prices to be confirmed",
    "",
    `Name: ${o.customer.name}`,
    `Email: ${o.customer.email || "-"}`,
    `WhatsApp / phone: ${o.customer.phone || "-"}`,
    `Ship to: ${ship || "-"}`,
    o.notes ? `\nNotes: ${o.notes}` : "",
  ]
    .join("\n")
    .trim();
}

export function whatsappLink(text: string) {
  return SITE.contact.whatsapp ? `https://wa.me/${SITE.contact.whatsapp}?text=${encodeURIComponent(text)}` : null;
}

export function mailtoLink(subject: string, body: string) {
  return SITE.contact.email
    ? `mailto:${SITE.contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    : null;
}

/** Fire-and-forget copy of a request to the optional webhook. Never throws. */
export async function sendToWebhook(payload: Record<string, unknown>) {
  if (!ORDER_WEBHOOK) return;
  try {
    await fetch(ORDER_WEBHOOK, {
      method: "POST",
      mode: "no-cors",
      headers: { "content-type": "text/plain" },
      body: JSON.stringify({ ...payload, site: SITE.url, sentAt: new Date().toISOString() }),
    });
  } catch {}
}
