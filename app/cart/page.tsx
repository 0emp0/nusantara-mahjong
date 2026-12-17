import type { Metadata } from "next";
import { CartView } from "@/components/CartView";
import { PageHero, Paper } from "@/components/ui";

export const metadata: Metadata = { title: "Your order", robots: { index: false } };

export default function CartPage() {
  return (
    <>
      <PageHero eyebrow="Your order" title="Review your order" />
      <Paper>
        <CartView />
      </Paper>
    </>
  );
}
