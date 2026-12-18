"use client";

import { sound } from "@/lib/angklung";
import { asset } from "@/lib/asset";
import { soundSave } from "@/lib/game-saves";
import { useStored } from "@/lib/game-store";
import { SITE } from "@/lib/site";
import { UNIFORM } from "@/lib/tile-sizes";
import { ALL_TILES, type Tile } from "@/lib/tiles";

/* Pieces shared by the games on the home page. */

export const [UW, UH] = UNIFORM;

/** Every design redrawn on the blank tile, so they all share one shape (tools/uniform.py). */
export const uniformSrc = (file: string) => asset(`/assets/uniform/${file}.webp`);

export const TILE_BY_FILE: Record<string, Tile> = Object.fromEntries(ALL_TILES.map((t) => [t.file, t]));

export function useMuted() {
  return useStored(soundSave).muted;
}

export function SoundToggle() {
  const muted = useMuted();
  return (
    <button
      type="button"
      className="g-sound"
      aria-pressed={!muted}
      aria-label="Sound"
      title={muted ? "Sound off" : "Sound on"}
      onClick={() => {
        soundSave.save({ muted: !muted });
        if (muted) sound.unlock();
      }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" fill="currentColor" stroke="none" />
        {muted ? (
          <path d="M16 9.5l5 5M21 9.5l-5 5" />
        ) : (
          <>
            <path d="M15.5 9a4.2 4.2 0 0 1 0 6" />
            <path d="M18.3 6.5a8 8 0 0 1 0 11" />
          </>
        )}
      </svg>
    </button>
  );
}

/** 0:42, 3:07 */
export const fmtTime = (secs: number) => `${Math.floor(secs / 60)}:${String(Math.floor(secs % 60)).padStart(2, "0")}`;

export function shuffled<T>(items: readonly T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const reduceMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Link straight to a game: the picker opens it from the hash. */
export const gameUrl = (id: string) => `${SITE.url}/#play-${id}`;

/** The share sheet where there is one, otherwise the clipboard. */
export async function shareScore(title: string, text: string, url: string): Promise<"shared" | "copied" | null> {
  try {
    if (typeof navigator.share === "function") {
      await navigator.share({ title, text, url });
      return "shared";
    }
    await navigator.clipboard.writeText(`${text}\n${url}`);
    return "copied";
  } catch {
    return null; // dismissed, or the clipboard is blocked
  }
}

/**
 * Scroll so `el` sits just under the fixed header. If it's taller than the
 * screen, keep its bottom (where the controls are) in view instead.
 */
export function bringIntoView(el: Element | null | undefined, keep: "whole" | "top" = "whole") {
  if (!el) return;
  const top = 70 + 12;
  const bottom = innerHeight - 12;
  const r = el.getBoundingClientRect();
  let dy = 0;
  if (keep === "top") {
    if (r.top < top || r.top > bottom - 160) dy = r.top - top;
  } else if (r.height <= bottom - top) {
    if (r.top < top || r.bottom > bottom) dy = r.top - top;
  } else {
    dy = r.bottom - bottom;
  }
  if (Math.abs(dy) > 4) scrollBy({ top: dy, behavior: reduceMotion() ? "auto" : "smooth" });
}
