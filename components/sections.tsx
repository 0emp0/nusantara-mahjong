import Link from "next/link";
import { SUITS } from "@/lib/tiles";
import { TileButton } from "./Lightbox";
import { TileImg } from "./TileImg";

/** Every tile, grouped by suit, on indigo felt. */
export function TileWall({ links = false }: { links?: boolean }) {
  return (
    <div className="wall">
      {SUITS.map((s) => (
        <div key={s.id} className={`wall-group ${s.tiles.length >= 8 ? "is-wide" : ""}`}>
          <p className="wall-label">
            <span className="han" aria-hidden="true">
              {s.han}
            </span>
            {links ? (
              <Link href={`/tiles#${s.id}`}>
                <strong>{s.name}</strong>
              </Link>
            ) : (
              <strong>{s.name}</strong>
            )}
            {s.classic !== s.name && s.classic}
          </p>
          <div className="wall-tiles">
            {s.tiles.map((t) => (
              <TileButton key={t.slug} slug={t.slug} label={t.name} className="wall-tile">
                <TileImg tile={t} />
              </TileButton>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export const CUSTOM_STEPS = [
  { t: "Send the idea", d: "Names, a logo, a sketch or a photo. Tell us which tiles it should go on." },
  { t: "Approve a proof", d: "See every custom tile drawn in the set’s style before anything is made." },
  { t: "Play with it", d: "Your tiles arrive as part of the set, back and finish matched." },
];

export function Steps({ steps = CUSTOM_STEPS }: { steps?: { t: string; d: string }[] }) {
  return (
    <ol className="steps reveal">
      {steps.map((s, i) => (
        <li key={s.t}>
          <span className="step-n">{i + 1}</span>
          <div>
            <h3>{s.t}</h3>
            <p>{s.d}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Classic suit → Nusantara suit, with a sample tile for each. */
export function SuitMap() {
  return (
    <div className="suit-map">
      {SUITS.map((s) => (
        <Link key={s.id} href={`/tiles#${s.id}`} className="suit-map-row reveal">
          <span className={`suit-map-han ${s.han.length > 1 ? "is-long" : ""}`} aria-hidden="true">
            {s.han}
          </span>
          <span className="suit-map-classic">{s.classic}</span>
          <span className="suit-map-arrow" aria-hidden="true">
            →
          </span>
          <span className="suit-map-name">{s.name}</span>
          <span className="suit-map-tiles" aria-hidden="true">
            {s.tiles.slice(0, 3).map((t) => (
              <TileImg key={t.slug} tile={t} alt="" />
            ))}
          </span>
        </Link>
      ))}
    </div>
  );
}
