import Link from "next/link";
import type { Product } from "@/lib/products";
import { priceLabel } from "@/lib/format";
import { Scene } from "./Scene";

const JV = ["꧑", "꧒", "꧓", "꧔", "꧕", "꧖", "꧗", "꧘", "꧙"];

export function Eyebrow({ n, children, light = false }: { n?: number; children: React.ReactNode; light?: boolean }) {
  return (
    <p className={`eyebrow ${light ? "eyebrow-light" : ""}`}>
      {n != null && (
        <span className="jv" aria-hidden="true">
          {JV[n - 1]}
        </span>
      )}
      {children}
    </p>
  );
}

export function SectionHead({
  n,
  eyebrow,
  title,
  sub,
  light = false,
  align = "center",
  as: H = "h2",
}: {
  n?: number;
  eyebrow: string;
  title: React.ReactNode;
  sub?: React.ReactNode;
  light?: boolean;
  align?: "center" | "left";
  as?: "h1" | "h2";
}) {
  return (
    <header className={`section-head reveal ${light ? "section-head-light" : ""} ${align === "left" ? "is-left" : ""}`}>
      <Eyebrow n={n} light={light}>
        {eyebrow}
      </Eyebrow>
      <H>{title}</H>
      {sub && <p className="section-sub">{sub}</p>}
    </header>
  );
}

export function Accordion({ items, light = false }: { items: { q: string; a: React.ReactNode }[]; light?: boolean }) {
  return (
    <div className={`accordion ${light ? "accordion-light" : ""}`}>
      {items.map((it) => (
        <details key={it.q}>
          <summary>
            <span>{it.q}</span>
            <span className="acc-icon" aria-hidden="true" />
          </summary>
          <div className="acc-body">{typeof it.a === "string" ? <p>{it.a}</p> : it.a}</div>
        </details>
      ))}
    </div>
  );
}

export function ProductCard({ p, eager = false }: { p: Product; eager?: boolean }) {
  return (
    <Link href={`/shop/${p.slug}`} className="product-card reveal">
      <Scene id={p.scenes[0]} eager={eager} className="product-card-scene" />
      <span className="product-card-body">
        <span className="product-card-name">{p.name}</span>
        <span className="product-card-tag">{p.tagline}</span>
        <span className="product-card-price">{priceLabel(p.price, { from: p.priceFrom, unit: p.priceUnit })}</span>
      </span>
      <span className="product-card-cta" aria-hidden="true">
        View <span>→</span>
      </span>
    </Link>
  );
}

/** Cream paper panel with the gold inner frame. */
export function Paper({ children, className = "", id }: { children: React.ReactNode; className?: string; id?: string }) {
  return (
    <section className={`panel paper ${className}`} id={id}>
      <div className="panel-inner">{children}</div>
    </section>
  );
}

export function PageHero({ eyebrow, title, sub, children }: { eyebrow: string; title: React.ReactNode; sub?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <section className="page-hero">
      <div className="page-hero-copy">
        <Eyebrow light>{eyebrow}</Eyebrow>
        <h1>{title}</h1>
        {sub && <p className="lede">{sub}</p>}
      </div>
      {children}
    </section>
  );
}

export function Breadcrumbs({ items }: { items: { href?: string; label: string }[] }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <ol>
        {items.map((it, k) => (
          <li key={it.label}>
            {it.href && k < items.length - 1 ? <Link href={it.href}>{it.label}</Link> : <span aria-current="page">{it.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
