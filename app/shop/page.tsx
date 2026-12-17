import type { Metadata } from "next";
import Link from "next/link";
import { Scene } from "@/components/Scene";
import { PageHero, Paper, ProductCard, SectionHead } from "@/components/ui";
import { PRODUCTS } from "@/lib/products";

export const metadata: Metadata = {
  title: "Shop",
  description: "Order the Nusantara mahjong set, a custom set with your own tiles, or spare tiles.",
};

export default function ShopPage() {
  return (
    <>
      <PageHero
        eyebrow="Shop"
        title={
          <>
            Choose your <em>set.</em>
          </>
        }
        sub="Every product is ordered by request: add what you want, check out, and we reply with the final price, shipping and how to pay."
      />
      <Paper>
        <div className="product-grid">
          {PRODUCTS.map((p, i) => (
            <ProductCard key={p.slug} p={p} eager={i === 0} />
          ))}
        </div>
      </Paper>
      <section className="shop-band">
        <div className="shop-band-scene reveal">
          <Scene id="spares" />
        </div>
        <div className="dark-card reveal">
          <SectionHead
            light
            align="left"
            eyebrow="Not sure yet?"
            title="Browse every tile first."
            sub="The tile guide shows all 47 designs, with the story behind each suit and a cheat sheet for the Javanese numerals."
          />
          <div className="hero-cta">
            <Link className="btn" href="/tiles">
              Open the tile guide
            </Link>
            <Link className="btn btn-ghost-light" href="/faq">
              Read the FAQ <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
