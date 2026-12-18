import type { Metadata } from "next";
import Link from "next/link";
import { TileButton } from "@/components/Lightbox";
import { SuitMap } from "@/components/sections";
import { TileImg } from "@/components/TileImg";
import { PageHero, Paper, SectionHead } from "@/components/ui";
import { ALL_TILES, SUITS } from "@/lib/tiles";

export const metadata: Metadata = {
  title: "The tile guide",
  description: "All 47 tile designs in the Nusantara mahjong set, suit by suit: angklung, aksara Jawa, landmarks, Komodo dragons, winds, flowers, fruit and the Joker.",
};

const JV_WORDS = ["siji", "loro", "telu", "papat", "lima", "enem", "pitu", "wolu", "sanga"];

export default function TilesPage() {
  const aksara = SUITS.find((s) => s.id === "aksara")!;
  return (
    <>
      <PageHero
        eyebrow="The tile guide"
        title={
          <>
            {ALL_TILES.length} tiles, <em>suit by suit.</em>
          </>
        }
        sub="How each classic suit was translated, what every tile shows, and a cheat sheet for counting in Javanese."
      >
        <nav className="guide-jump" aria-label="Jump to a suit">
          {SUITS.map((s) => (
            <a key={s.id} href={`#${s.id}`}>
              <span className="han" aria-hidden="true">
                {s.han}
              </span>
              {s.name}
            </a>
          ))}
        </nav>
      </PageHero>

      <Paper>
        <SectionHead eyebrow="At a glance" title="Classic suit → Nusantara suit" sub="Each Indonesian suit stands in one-to-one for a classic one, so any rules you already play still work." />
        <SuitMap />
      </Paper>

      {SUITS.map((s, i) => (
        <section key={s.id} id={s.id} className={`guide-suit ${i % 2 ? "guide-suit-paper panel paper" : "felt"}`}>
          <div className={i % 2 ? "panel-inner" : "guide-inner"}>
            <div className="guide-head reveal">
              <p className="guide-han" aria-hidden="true">
                {s.han}
              </p>
              <div>
                <p className={`eyebrow ${i % 2 ? "" : "eyebrow-light"}`}>
                  {s.classic !== s.name ? `In place of ${s.classic}` : "The wildcard"}
                </p>
                <h2>{s.name}</h2>
                <p className="guide-long">{s.long}</p>
              </div>
            </div>
            <div className={`guide-tiles ${s.tiles.length === 9 ? "is-nine" : ""}`} style={{ ["--tw" as string]: `${Math.min(s.tileWidth, 150)}px` }}>
              {s.tiles.map((t) => (
                <figure key={t.slug} className="guide-tile reveal">
                  <TileButton slug={t.slug} label={t.name} className="tile-btn">
                    <TileImg tile={t} />
                  </TileButton>
                  <figcaption>
                    <Link href={`/tiles/${t.slug}`}>{t.name}</Link>
                    <span>{t.note}</span>
                  </figcaption>
                </figure>
              ))}
            </div>

            {s.id === "aksara" && (
              <div className="jv-chart reveal" id="angka-jawa" aria-labelledby="jv-title">
                <h3 id="jv-title">Cheat sheet: angka Jawa</h3>
                <ol>
                  {aksara.tiles.map((t, k) => (
                    <li key={t.slug}>
                      <TileImg tile={t} alt="" />
                      <span className="jv-num">{k + 1}</span>
                      <span className="jv-word">{JV_WORDS[k]}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </section>
      ))}
    </>
  );
}
