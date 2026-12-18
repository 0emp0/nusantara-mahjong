"use client";

import { useSyncExternalStore } from "react";
import { ALL_TILES } from "@/lib/tiles";

/*
 * The daily puzzle for Tebak Gambar. Everyone gets the same tile on the same
 * (local) day: day 1 is 1 December 2026, and the 47 designs come round in a
 * fixed shuffled order, so a tile doesn't repeat for 47 days.
 */

const EPOCH_DAY = Date.UTC(2026, 11, 1) / 864e5;

export function dayNumber(d: Date) {
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) - EPOCH_DAY + 1;
}

/** A small seeded random generator (mulberry32). */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ORDER = (() => {
  const rnd = seeded(0x7eba6);
  const a = ALL_TILES.map((_, i) => i);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
})();

export type Puzzle = { tile: number; fx: number; fy: number };

/** The close-up's centre, kept near the middle of the tile where the drawing is. */
export function focusFor(rnd: () => number) {
  return { fx: 0.36 + rnd() * 0.28, fy: 0.4 + rnd() * 0.22 };
}

export function puzzleFor(day: number): Puzzle {
  const n = ORDER.length;
  return { tile: ORDER[(((day - 1) % n) + n) % n], ...focusFor(seeded(day * 7919)) };
}

/* today's day number, which ticks over at local midnight */

function subscribe(l: () => void) {
  let id = 0;
  const arm = () => {
    const now = new Date();
    const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1);
    id = window.setTimeout(() => {
      l();
      arm();
    }, next.getTime() - now.getTime());
  };
  arm();
  const onVisible = () => document.visibilityState === "visible" && l();
  document.addEventListener("visibilitychange", onVisible);
  return () => {
    clearTimeout(id);
    document.removeEventListener("visibilitychange", onVisible);
  };
}

/** Today's puzzle number, or 0 during the server render. */
export function useToday() {
  return useSyncExternalStore(subscribe, () => dayNumber(new Date()), () => 0);
}
