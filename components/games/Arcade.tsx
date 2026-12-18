"use client";

import dynamic from "next/dynamic";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { asset } from "@/lib/asset";
import { bacaSave, borobudurSave, kembarSave, tebakSave } from "@/lib/game-saves";
import { useStored } from "@/lib/game-store";
import { BacaAngka } from "./BacaAngka";
import { useToday } from "./daily";
import { fmtTime, reduceMotion, uniformSrc } from "./shared";

/*
 * The games section on the home page: a row of game cards to pick from, and
 * the picked game below. Baca Angka is the default and renders with the page;
 * the others load when they're picked. A link to #play-<id> opens that game.
 */

const Loading = () => (
  <div className="game is-loading" aria-busy="true">
    <div className="g-card dark-card" />
    <div className="g-stage" />
  </div>
);

const Borobudur = dynamic(() => import("./Borobudur").then((m) => m.Borobudur), { ssr: false, loading: Loading });
const TebakGambar = dynamic(() => import("./TebakGambar").then((m) => m.TebakGambar), { ssr: false, loading: Loading });
const Kembar = dynamic(() => import("./Kembar").then((m) => m.Kembar), { ssr: false, loading: Loading });

const GAMES = [
  { id: "baca-angka", name: "Baca Angka", en: "Read the numbers", kind: "30 seconds", Game: BacaAngka, Art: BacaArt, Badge: BacaBadge },
  { id: "borobudur", name: "Borobudur", en: "Clear the temple", kind: "Tile solitaire", Game: Borobudur, Art: TempleArt, Badge: TempleBadge },
  { id: "tebak-gambar", name: "Tebak Gambar", en: "Tile of the day", kind: "Daily puzzle", Game: TebakGambar, Art: LensArt, Badge: TebakBadge },
  { id: "kembar", name: "Kembar", en: "Find the pairs", kind: "Memory", Game: Kembar, Art: PairArt, Badge: KembarBadge },
] as const;

type GameId = (typeof GAMES)[number]["id"];
const isGame = (id: string): id is GameId => GAMES.some((g) => g.id === id);

/* the game named in the URL hash, e.g. #play-borobudur */
function subscribeHash(l: () => void) {
  addEventListener("hashchange", l);
  return () => removeEventListener("hashchange", l);
}
const hashGame = () => {
  const m = location.hash.match(/^#play-([a-z-]+)$/);
  return m && isGame(m[1]) ? m[1] : null;
};

export function Arcade({ eyebrow }: { eyebrow: React.ReactNode }) {
  const fromHash = useSyncExternalStore(subscribeHash, hashGame, () => null);
  const [picked, setPicked] = useState<GameId | null>(null);
  const current = picked ?? fromHash ?? "baca-angka";
  const section = useRef<HTMLElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  const game = GAMES.find((g) => g.id === current)!;
  const index = GAMES.indexOf(game);

  const pick = (id: GameId, focus = false) => {
    setPicked(id);
    const k = GAMES.findIndex((g) => g.id === id);
    const card = strip.current?.children[k] as HTMLElement | undefined;
    card?.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "nearest", inline: "nearest" });
    if (focus) card?.focus();
  };

  /* arriving on a #play-<id> link: bring the section into view */
  useEffect(() => {
    if (fromHash) section.current?.scrollIntoView({ block: "start" });
  }, [fromHash]);

  /* arrows only when the strip overflows */
  useLayoutEffect(() => {
    const el = strip.current;
    if (!el) return;
    const measure = () => {
      const start = el.scrollLeft <= 4;
      const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
      setEdges((e) => (e.start === start && e.end === end ? e : { start, end }));
    };
    // the observer also fires once straight away, which takes the first measurement
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    el.addEventListener("scroll", measure, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", measure);
    };
  }, []);

  const nudge = (dir: 1 | -1) => strip.current?.scrollBy({ left: dir * strip.current.clientWidth * 0.8, behavior: reduceMotion() ? "auto" : "smooth" });

  const { Game } = game;
  return (
    <section className="arcade" id="play" ref={section} aria-label="Games">
      <div className="arcade-head">
        {eyebrow}
        <p className="arcade-sub">Four games, played with the Nusantara tiles. Pick one.</p>
      </div>

      <div className="arcade-rail">
        {!edges.start && (
          <button type="button" className="arcade-nudge is-prev" aria-label="Previous games" onClick={() => nudge(-1)}>
            ‹
          </button>
        )}
        <div
          className="arcade-picker"
          role="tablist"
          aria-label="Choose a game"
          ref={strip}
          onKeyDown={(e) => {
            let k: number | null = null;
            if (e.key === "ArrowRight") k = (index + 1) % GAMES.length;
            if (e.key === "ArrowLeft") k = (index - 1 + GAMES.length) % GAMES.length;
            if (e.key === "Home") k = 0;
            if (e.key === "End") k = GAMES.length - 1;
            if (k === null) return;
            e.preventDefault();
            pick(GAMES[k].id, true);
          }}
        >
          {GAMES.map((g) => {
            const on = g.id === current;
            const { Art, Badge } = g;
            return (
              <button
                key={g.id}
                type="button"
                role="tab"
                id={`tab-${g.id}`}
                aria-selected={on}
                aria-controls="play-panel"
                tabIndex={on ? 0 : -1}
                className="arcade-pick"
                onClick={() => pick(g.id)}
              >
                <span className="arcade-art" aria-hidden="true">
                  <Art />
                </span>
                <span className="arcade-text">
                  <span className="arcade-kind">{g.kind}</span>
                  <strong>{g.name}</strong>
                  <span className="arcade-en">{g.en}</span>
                </span>
                <Badge />
              </button>
            );
          })}
        </div>
        {!edges.end && (
          <button type="button" className="arcade-nudge is-next" aria-label="More games" onClick={() => nudge(1)}>
            ›
          </button>
        )}
      </div>

      <div className="arcade-game" id="play-panel" role="tabpanel" aria-labelledby={`tab-${current}`} key={current}>
        <Game />
      </div>
    </section>
  );
}

/* ---------- card art: small arrangements of real tiles ---------- */

const Img = ({ src, className }: { src: string; className?: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={src} alt="" className={className} draggable={false} loading="lazy" />
);

function BacaArt() {
  return (
    <span className="art-baca">
      <Img src={asset("/assets/tiles/char-5.webp")} className="art-tile" />
      <span className="art-key">5</span>
    </span>
  );
}

function TempleArt() {
  return (
    <span className="art-temple">
      {["dragon-red", "wind-e", "dots-3", "bamboo-1", "flower-red-3", "dragon-green"].map((f, k) => (
        <Img key={f} src={uniformSrc(f)} className={`art-t art-t${k}`} />
      ))}
    </span>
  );
}

function LensArt() {
  return (
    <span className="art-lens">
      <Img src={uniformSrc("flower-red-3")} className="art-tile" />
      <span className="art-glass" style={{ backgroundImage: `url(${asset("/assets/tiles/flower-red-3.webp")})` }} />
    </span>
  );
}

function PairArt() {
  return (
    <span className="art-pair">
      <span className="art-back" />
      <Img src={uniformSrc("dragon-green")} className="art-tile" />
    </span>
  );
}

/* ---------- badges: what this device remembers ---------- */

function BacaBadge() {
  const s = useStored(bacaSave);
  return <span className="arcade-badge">{s.plays ? `Best ${s.best}` : "New"}</span>;
}

function TempleBadge() {
  const s = useStored(borobudurSave);
  return <span className="arcade-badge">{s.wins ? `Best ${fmtTime(s.best)}` : "New"}</span>;
}

function KembarBadge() {
  const s = useStored(kembarSave);
  return <span className="arcade-badge">{s.wins ? `Best ${s.bestMoves} turns` : "New"}</span>;
}

function TebakBadge() {
  const today = useToday();
  const s = useStored(tebakSave);
  const d = today ? s.days[String(today)] : undefined;
  if (!today) return <span className="arcade-badge">Daily</span>;
  if (d?.done) return <span className="arcade-badge is-done">{d.solved ? `Solved · ${d.guesses.length}/6` : "Back tomorrow"}</span>;
  return <span className="arcade-badge is-fresh">New tile today</span>;
}
