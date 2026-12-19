import type { Metadata } from "next";
import { Checkout } from "@/components/Checkout";
import { PageHero, Paper } from "@/components/ui";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <>
      <PageHero eyebrow="Checkout" title="Send your order request" sub="Send the order to us on WhatsApp. We reply with the final price, shipping and how to pay. Nothing is charged here." />
      <Paper>
        <Checkout />
      </Paper>
    </>
  );
}
