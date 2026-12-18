import Link from "next/link";
import { FlipTile } from "@/components/FlipTile";
import { GameSection } from "@/components/games/GameSection";
import { HeroFan } from "@/components/HeroFan";
import { Scene } from "@/components/Scene";
import { TileWall } from "@/components/sections";
import { SuitBrowser } from "@/components/SuitBrowser";
import { Accordion, Eyebrow, Paper, ProductCard, SectionHead } from "@/components/ui";
import { priceLabel } from "@/lib/format";
import { PRODUCTS, productBySlug } from "@/lib/products";
import { ALL_TILES, tileByFile } from "@/lib/tiles";
import { HOME_FAQ } from "@/lib/faq";

export default function Home() {
  const set = productBySlug("nusantara-set")!;
  const komodo = tileByFile("dragon-green");
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <Eyebrow light>Indonesian mahjong tiles</Eyebrow>
          <h1>
            Mahjong, drawn from the <em>archipelago.</em>
          </h1>
          <p className="lede">
            {ALL_TILES.length} tile designs redrawn in Indonesia’s own motifs. Angklung count the bamboo suit, Javanese numerals take the
            characters, and three Komodo dragons guard the wall.
          </p>
          <div className="hero-cta">
            <Link className="btn" href="/shop/nusantara-set">
              Shop the set
            </Link>
            <Link className="btn btn-ghost-light" href="/tiles">
              See every tile <span aria-hidden="true">→</span>
            </Link>
          </div>
          <ul className="hero-facts" aria-label="At a glance">
            <li>
              <strong>{ALL_TILES.length}</strong> original designs
            </li>
            <li>
              <strong>8</strong> tile families
            </li>
            <li>
              <strong>Custom</strong> tiles on request
            </li>
          </ul>
        </div>
        <HeroFan />
      </section>

      <Paper id="suits">
        <SectionHead
          n={1}
          eyebrow="The suits"
          title="Every suit, translated."
          sub="The rules don’t change. The pictures do. Each classic suit has an Indonesian counterpart, drawn on a cream face inside a thin gold frame."
        />
        <SuitBrowser />
      </Paper>

      <GameSection
        id="baca-angka"
        eyebrow={
          <Eyebrow n={2} light>
            Play
          </Eyebrow>
        }
        sub="You’ve met the Javanese numerals. Now read them against the clock."
      />

      <section className="spotlight">
        <div className="spotlight-scene reveal">
          <Scene id="fan" />
        </div>
        <div className="spotlight-copy dark-card reveal">
          <Eyebrow n={3} light>
            The set
          </Eyebrow>
          <h2>{set.name}</h2>
          <p className="spotlight-tag">{set.tagline}</p>
          <ul className="spotlight-list">
            {set.highlights.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
          <p className="spotlight-price">{priceLabel(set.price)}</p>
          <div className="hero-cta">
            <Link className="btn" href="/shop/nusantara-set">
              View the set
            </Link>
            <Link className="btn btn-ghost-light" href="/shop">
              All products <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      <GameSection
        id="borobudur"
        eyebrow={
          <Eyebrow n={4} light>
            Play
          </Eyebrow>
        }
        sub="The set, stacked into a temple. Take it apart one pair at a time."
      />

      <section className="split" id="back">
        <div className="flip-stage reveal">
          <FlipTile src={komodo.src} w={komodo.w} h={komodo.h} alt="Green Komodo dragon tile, face up" startFlipped drag />
          <p className="flip-hint">Tap or drag to turn it over</p>
        </div>
        <div className="dark-card reveal">
          <Eyebrow n={5} light>
            The back
          </Eyebrow>
          <h2>Face down, it still looks good.</h2>
          <p className="split-text">
            Every tile has the same indigo paisley on its back, in cream and vermilion. It’s the pattern behind this whole site. Build the
            wall and the table looks finished before anyone draws a tile.
          </p>
          <dl className="specs">
            <div>
              <dt>Face</dt>
              <dd>Cream, gold frame</dd>
            </div>
            <div>
              <dt>Back</dt>
              <dd>Indigo paisley</dd>
            </div>
            <div>
              <dt>Suited tiles</dt>
              <dd>27 designs, 1 to 9</dd>
            </div>
            <div>
              <dt>Honours &amp; bonus</dt>
              <dd>20 designs</dd>
            </div>
          </dl>
        </div>
      </section>

      <GameSection
        id="kembar"
        eyebrow={
          <Eyebrow n={6} light>
            Play
          </Eyebrow>
        }
        sub="Face down, every tile looks the same. Remember which paisley hides which picture."
      />

      <section className="felt" id="set">
        <SectionHead n={7} light eyebrow="The full set" title={`All ${ALL_TILES.length} designs.`} sub="Tap any tile for a closer look, or open the tile guide for the story behind each suit." />
        <TileWall links />
        <div className="center-cta reveal">
          <Link className="btn" href="/tiles">
            Open the tile guide
          </Link>
        </div>
      </section>

      <GameSection
        id="tebak-gambar"
        eyebrow={
          <Eyebrow n={8} light>
            Play
          </Eyebrow>
        }
        sub={`One of those ${ALL_TILES.length} is hiding behind a close-up. A new one every day.`}
      />

      <Paper id="shop">
        <SectionHead n={9} eyebrow="Shop" title="Bring the archipelago to the table." sub="Order the set as it is, or with your own tiles added. Checkout continues on WhatsApp." />
        <div className="product-grid product-grid-2">
          {PRODUCTS.map((p) => (
            <ProductCard key={p.slug} p={p} />
          ))}
        </div>
      </Paper>

      <section className="faq-band">
        <div className="dark-card faq-card reveal">
          <div>
            <Eyebrow light>Questions</Eyebrow>
            <h2>Before you order</h2>
            <p className="split-text">How ordering works, what’s in the set, and what you can put on a custom tile.</p>
            <Link className="btn btn-ghost-light" href="/faq">
              All questions <span aria-hidden="true">→</span>
            </Link>
          </div>
          <Accordion light items={HOME_FAQ} />
        </div>
      </section>
    </>
  );
}
