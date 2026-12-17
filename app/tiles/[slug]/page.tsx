import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddSpareButton } from "@/components/AddSpareButton";
import { FlipTile } from "@/components/FlipTile";
import { TileImg } from "@/components/TileImg";
import { Breadcrumbs } from "@/components/ui";
import { ALL_TILES, SUIT_BY_ID, tileBySlug } from "@/lib/tiles";

export function generateStaticParams() {
  return ALL_TILES.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/tiles/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const t = tileBySlug(slug);
  if (!t) return {};
  const s = SUIT_BY_ID[t.suitId];
  return {
    title: `${t.name} (${s.name})`,
    description: `${t.name}: ${t.note}. A tile from the ${s.name} suit, which replaces ${s.classic} in the Nusantara mahjong set.`,
    openGraph: { images: [{ url: t.src, width: t.w, height: t.h }] },
  };
}

export default async function TilePage({ params }: PageProps<"/tiles/[slug]">) {
  const { slug } = await params;
  const tile = tileBySlug(slug);
  if (!tile) notFound();
  const suit = SUIT_BY_ID[tile.suitId];
  const i = ALL_TILES.findIndex((t) => t.slug === slug);
  const prev = ALL_TILES[(i - 1 + ALL_TILES.length) % ALL_TILES.length];
  const next = ALL_TILES[(i + 1) % ALL_TILES.length];

  return (
    <div className="tile-page">
      <div className="tile-page-main">
        <div className="tile-page-stage">
          <FlipTile
            src={tile.src}
            w={tile.w}
            h={tile.h}
            alt={`${tile.name} tile, face up`}
            drag
            eager
            className="tile-page-flip"
            style={{ width: `min(${Math.round(tile.w * 0.82)}px, 72vw)` }}
          />
          <p className="flip-hint">Tap or drag to see the back</p>
        </div>
        <div className="tile-page-info dark-card">
          <Breadcrumbs
            items={[
              { href: "/", label: "Home" },
              { href: "/tiles", label: "Tiles" },
              { href: `/tiles#${suit.id}`, label: suit.name },
              { label: tile.name },
            ]}
          />
          <p className="eyebrow eyebrow-light">
            <span className="han-inline" aria-hidden="true">
              {suit.han}
            </span>
            {suit.name}
            {suit.classic !== suit.name ? ` · in place of ${suit.classic}` : ""}
          </p>
          <h1>{tile.name}</h1>
          <p className="tile-page-note">{tile.note}</p>
          <p className="tile-page-long">{suit.long}</p>
          <div className="hero-cta">
            <Link className="btn" href="/shop/nusantara-set">
              Shop the full set
            </Link>
            <AddSpareButton slug={tile.slug} compact />
          </div>
          <nav className="tile-page-pager" aria-label="Other tiles">
            <Link href={`/tiles/${prev.slug}`} rel="prev">
              <span aria-hidden="true">←</span> {prev.name}
            </Link>
            <Link href={`/tiles/${next.slug}`} rel="next">
              {next.name} <span aria-hidden="true">→</span>
            </Link>
          </nav>
        </div>
      </div>

      {suit.tiles.length > 1 && (
        <section className="tile-page-suit">
          <p className="eyebrow eyebrow-light">More in {suit.name}</p>
          <div className="tile-page-row">
            {suit.tiles.map((t) => (
              <Link key={t.slug} href={`/tiles/${t.slug}`} className={`tile-link ${t.slug === tile.slug ? "is-current" : ""}`} aria-current={t.slug === tile.slug ? "page" : undefined}>
                <TileImg tile={t} />
                <span>{t.name}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
