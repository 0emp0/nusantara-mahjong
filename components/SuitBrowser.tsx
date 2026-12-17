"use client";

import { useRef, useState } from "react";
import { SUITS } from "@/lib/tiles";
import { TileButton } from "./Lightbox";
import { TileImg } from "./TileImg";

const EASE = "cubic-bezier(0.18, 0.9, 0.24, 1.06)";

/** Tabs across the eight tile families, with the selected suit's tiles dealt in. */
export function SuitBrowser() {
  const [i, setI] = useState(0);
  const tabs = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const suit = SUITS[i];

  const select = (n: number) => {
    if (n === i) return;
    setI(n);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tab = tabs.current?.children[n] as HTMLElement | undefined;
    if (tab && tabs.current && tabs.current.scrollWidth > tabs.current.clientWidth) {
      tabs.current.scrollTo({ left: tab.offsetLeft - 22, behavior: reduce ? "auto" : "smooth" });
    }
    if (reduce) return;
    requestAnimationFrame(() => {
      copy.current?.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], {
        duration: 450,
        easing: EASE,
      });
      [...(grid.current?.children ?? [])].forEach((el, k) =>
        (el as HTMLElement).animate(
          [{ opacity: 0, transform: "translateY(34px) rotate(-5deg) scale(0.94)" }, { opacity: 1, transform: "none" }],
          { duration: 650, delay: 60 + k * 45, easing: EASE, fill: "backwards" }
        )
      );
    });
  };

  // equal heights across a row: narrower tiles get a narrower width, not more height
  const aspects = suit.tiles.map((x) => x.w / x.h).sort((a, b) => a - b);
  const ref = aspects[Math.floor(aspects.length / 2)];
  const same = suit.classic === suit.name;

  return (
    <>
      <div
        className="suit-tabs"
        role="tablist"
        aria-label="Suits"
        ref={tabs}
        onKeyDown={(e) => {
          let n: number | null = null;
          if (e.key === "ArrowRight") n = (i + 1) % SUITS.length;
          if (e.key === "ArrowLeft") n = (i - 1 + SUITS.length) % SUITS.length;
          if (e.key === "Home") n = 0;
          if (e.key === "End") n = SUITS.length - 1;
          if (n === null) return;
          e.preventDefault();
          select(n);
          (tabs.current?.children[n] as HTMLElement | undefined)?.focus();
        }}
      >
        {SUITS.map((s, k) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            id={`tab-${s.id}`}
            aria-selected={k === i}
            aria-controls="suit-panel"
            tabIndex={k === i ? 0 : -1}
            className="suit-tab"
            onClick={() => select(k)}
          >
            <span className="han" aria-hidden="true">
              {s.han}
            </span>
            {s.name}
          </button>
        ))}
      </div>

      <div className="suit-stage">
        <div className="suit-copy" ref={copy} aria-live="polite">
          <p className="suit-swap">
            <span className="suit-han">{suit.han}</span>
            {!same && <span className="suit-classic">{suit.classic}</span>}
            {!same && (
              <span className="suit-arrow" aria-hidden="true">
                →
              </span>
            )}
            <span className="suit-name">{suit.name}</span>
          </p>
          <h3>{suit.title}</h3>
          <p>{suit.story}</p>
          <p className="suit-hint">Tap a tile to look closer.</p>
        </div>
        <div
          className="suit-tiles"
          id="suit-panel"
          role="tabpanel"
          aria-labelledby={`tab-${suit.id}`}
          ref={grid}
          style={{ ["--cols" as string]: suit.cols, ["--tw" as string]: `${suit.tileWidth}px` }}
        >
          {suit.tiles.map((tile) => (
            <TileButton key={tile.slug} slug={tile.slug} label={tile.name}>
              <TileImg tile={tile} style={{ width: `${Math.min(100, ((tile.w / tile.h) / ref) * 100).toFixed(2)}%` }} />
              {suit.id !== "angklung" && (
                <span className="tile-cap" aria-hidden="true">
                  {tile.note}
                </span>
              )}
            </TileButton>
          ))}
        </div>
      </div>
    </>
  );
}
