import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, Paper } from "@/components/ui";

export const metadata: Metadata = {
  title: "Shipping & returns",
  description: "How shipping, payment and returns work for the Nusantara mahjong set.",
};

// Placeholder policy: kept to process, no promised timings or windows. Replace
// with the real policy (carriers, lead times, return window) before launch.
const SECTIONS = [
  {
    title: "Ordering and payment",
    body: [
      "Checkout sends us an order request, not a payment. We reply with the final price, the shipping cost to your address, an estimated date, and how to pay.",
      "Your order is confirmed once you've agreed and paid. Custom sets start production only after you approve the proof.",
    ],
  },
  {
    title: "Shipping",
    body: [
      "We pack every set to travel. Shipping cost and timing depend on where it's going, so we confirm both in our reply to your request.",
      "Need it by a particular date, like a wedding or Imlek? Say so in the notes when you check out.",
    ],
  },
  {
    title: "If something arrives damaged",
    body: [
      "Send us a photo of the damaged tile or box as soon as you can, along with your order reference. We'll make it right, usually by sending replacement tiles.",
    ],
  },
  {
    title: "Returns",
    body: [
      "Custom tiles are made for you, so they can't be returned unless they arrive damaged or differ from the proof you approved.",
      "For anything else, contact us and we'll work it out together.",
    ],
  },
];

export default function ShippingPage() {
  return (
    <>
      <PageHero eyebrow="Help" title={<>Shipping <em>&amp;</em> returns</>} sub="How your order gets from our table to yours." />
      <Paper>
        <div className="prose">
          {SECTIONS.map((s) => (
            <section key={s.title} className="reveal">
              <h2>{s.title}</h2>
              {s.body.map((b) => (
                <p key={b.slice(0, 24)}>{b}</p>
              ))}
            </section>
          ))}
          <p className="prose-cta">
            Questions? <Link href="/contact">Get in touch</Link> or read the <Link href="/faq">FAQ</Link>.
          </p>
        </div>
      </Paper>
    </>
  );
}
