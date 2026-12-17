import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CustomBuyBox, SetBuyBox, SparePicker } from "@/components/BuyBox";
import { ProductGallery } from "@/components/ProductGallery";
import { Scene, SCENES } from "@/components/Scene";
import { Steps } from "@/components/sections";
import { Accordion, Breadcrumbs, Paper, ProductCard, SectionHead } from "@/components/ui";
import { priceLabel } from "@/lib/format";
import { PRODUCTS, productBySlug } from "@/lib/products";
import { SITE } from "@/lib/site";
import { SET_CONTENTS, SET_TOTAL, SUIT_BY_ID } from "@/lib/tiles";

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/shop/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = productBySlug(slug);
  if (!p) return {};
  return { title: p.name, description: p.tagline };
}

export default async function ProductPage({ params }: PageProps<"/shop/[slug]">) {
  const { slug } = await params;
  const p = productBySlug(slug);
  if (!p) notFound();

  const slides = p.scenes.map((id, k) => ({
    id,
    label: SCENES[id].label,
    node: <Scene id={id} eager={k === 0} />,
    thumb: <Scene id={id} />,
  }));
  const others = PRODUCTS.filter((x) => x.slug !== p.slug);
  const price = priceLabel(p.price, { from: p.priceFrom, unit: p.priceUnit });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.tagline,
    brand: { "@type": "Brand", name: SITE.brand },
    ...(p.price != null && {
      offers: { "@type": "Offer", price: p.price, priceCurrency: SITE.currency, availability: "https://schema.org/PreOrder" },
    }),
  };

  return (
    <div className="pdp">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="pdp-main">
        <ProductGallery slides={slides} />
        <div className="pdp-info">
          <Breadcrumbs items={[{ href: "/", label: "Home" }, { href: "/shop", label: "Shop" }, { label: p.short }]} />
          <h1>{p.name}</h1>
          <p className="pdp-tagline">{p.tagline}</p>
          <p className="pdp-price">
            {price}
            {p.price == null && <small>We quote when you send your order</small>}
          </p>
          {p.kind !== "spares" && (
            <ul className="pdp-highlights">
              {p.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          )}
          {p.kind === "set" && <SetBuyBox product={p} />}
          {p.kind === "custom" && <CustomBuyBox product={p} />}
          {p.kind === "spares" && (
            <>
              <ul className="pdp-highlights">
                {p.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
              <a className="btn btn-block" href="#pick">
                Choose your tiles
              </a>
            </>
          )}
          <div className="pdp-trust">
            <p>
              <strong>Order request</strong>
              Nothing is charged at checkout
            </p>
            <p>
              <strong>Classic rules</strong>
              Every suit maps one-to-one
            </p>
            <p>
              <strong>Spares</strong>
              Any tile can be replaced
            </p>
          </div>
        </div>
      </div>

      {p.kind === "spares" && (
        <Paper id="pick" className="pdp-section">
          <SectionHead eyebrow="Pick your spares" title="Tap the tiles you need." sub="Tap a tile to add one, and use + and − to change the count." />
          <SparePicker product={p} />
        </Paper>
      )}

      {p.kind === "set" && (
        <Paper className="pdp-section">
          <div className="contents">
            <div>
              <SectionHead align="left" eyebrow="What’s in the set" title={`${SET_TOTAL} tiles, plus Jokers.`} sub="Four of each suited tile, wind and dragon, plus one of each flower and fruit. We confirm the exact count, including Jokers, when we reply to your order." />
            </div>
            <table className="contents-table reveal">
              <tbody>
                {SET_CONTENTS.map((r) => (
                  <tr key={r.label}>
                    <th scope="row">
                      <span className="han" aria-hidden="true">
                        {SUIT_BY_ID[r.suit].han}
                      </span>
                      <Link href={`/tiles#${r.suit}`}>{r.label}</Link>
                    </th>
                    <td>
                      {r.copies > 1 ? `${r.copies} × ${r.count / r.copies} = ` : ""}
                      {r.count}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row">Total</th>
                  <td>{SET_TOTAL} + Jokers</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </Paper>
      )}

      {p.kind === "custom" && (
        <Paper className="pdp-section">
          <SectionHead eyebrow="How it works" title="From idea to tile in three steps." />
          <Steps />
        </Paper>
      )}

      <section className="pdp-section pdp-details">
        <div className="dark-card reveal">
          <SectionHead light align="left" eyebrow="Details" title="About this product" />
          <Accordion light items={[...p.details.map((d) => ({ q: d.title, a: d.body })), ...p.faq.map((f) => ({ q: f.q, a: f.a }))]} />
        </div>
      </section>

      <section className="pdp-section related">
        <SectionHead light eyebrow="You might also like" title="More from the shop" />
        <div className="product-grid product-grid-2">
          {others.map((o) => (
            <ProductCard key={o.slug} p={o} />
          ))}
        </div>
      </section>
    </div>
  );
}
