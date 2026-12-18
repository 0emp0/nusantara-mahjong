"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { BacaAngka } from "./BacaAngka";

/*
 * One game as its own section of the home page, with a short line tying it to
 * the section before. Baca Angka renders with the page; the others load as
 * soon as the page is up. A link to #play-<id> lands on that game.
 */

const Loading = () => (
  <div className="game is-loading" aria-busy="true">
    <div className="g-card dark-card" />
    <div className="g-stage" />
  </div>
);

const GAMES = {
  "baca-angka": { name: "Baca Angka", Game: BacaAngka },
  borobudur: { name: "Borobudur", Game: dynamic(() => import("./Borobudur").then((m) => m.Borobudur), { ssr: false, loading: Loading }) },
  "tebak-gambar": { name: "Tebak Gambar", Game: dynamic(() => import("./TebakGambar").then((m) => m.TebakGambar), { ssr: false, loading: Loading }) },
  kembar: { name: "Kembar", Game: dynamic(() => import("./Kembar").then((m) => m.Kembar), { ssr: false, loading: Loading }) },
};

export type GameId = keyof typeof GAMES;

export function GameSection({ id, eyebrow, sub }: { id: GameId; eyebrow: React.ReactNode; sub: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useHoldHash(ref, id);
  const { name, Game } = GAMES[id];
  return (
    <section className="play" id={`play-${id}`} ref={ref} aria-label={`Game: ${name}`}>
      <div className="play-head reveal">
        {eyebrow}
        <p className="play-sub">{sub}</p>
      </div>
      <Game />
    </section>
  );
}

/* Arriving on #play-<id>: the games above it are still loading, and each one
   that loads pushes this one down. Keep it at the top until the page settles
   or the visitor starts scrolling. */
const TAKEOVER = ["wheel", "touchstart", "keydown", "pointerdown"] as const;

function useHoldHash(ref: React.RefObject<HTMLElement | null>, id: GameId) {
  useEffect(() => {
    const el = ref.current;
    if (!el || location.hash !== `#play-${id}`) return;
    const hold = () => el.scrollIntoView({ block: "start", behavior: "instant" });
    const ro = new ResizeObserver(hold); // fires once straight away too
    ro.observe(document.body);
    const timer = setTimeout(() => stop(), 3000);
    function stop() {
      ro.disconnect();
      clearTimeout(timer);
      TAKEOVER.forEach((e) => removeEventListener(e, stop));
    }
    TAKEOVER.forEach((e) => addEventListener(e, stop, { passive: true }));
    return stop;
  }, [ref, id]);
}
