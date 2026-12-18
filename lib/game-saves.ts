import { createStore, num } from "./game-store";

/*
 * What the games remember on this device. Kept apart from the game components
 * so the game picker can show each game's best without loading the game.
 */

/** Baca Angka: best score, and progress per numeral (0 hint shown … 3 learned). */
export const bacaSave = createStore(
  "nm-baca-angka-v1",
  { best: 0, plays: 0, mastery: Array.from({ length: 9 }, () => 0) },
  (r) => ({
    best: num(r.best),
    plays: num(r.plays),
    mastery: Array.from({ length: 9 }, (_, k) => Math.max(0, Math.min(3, num((r.mastery as unknown[] | undefined)?.[k])))),
  })
);

/** Borobudur: best (lowest) time to clear the temple, in seconds. */
export const borobudurSave = createStore("nm-borobudur-v1", { best: 0, wins: 0 }, (r) => ({ best: num(r.best), wins: num(r.wins) }));

/** Kembar: fewest moves and best time for a clear. */
export const kembarSave = createStore("nm-kembar-v1", { bestMoves: 0, bestTime: 0, wins: 0 }, (r) => ({
  bestMoves: num(r.bestMoves),
  bestTime: num(r.bestTime),
  wins: num(r.wins),
}));

/** Tebak Gambar: the guesses made on each daily puzzle, and the streak. */
export type TebakDay = { guesses: number[]; done: boolean; solved: boolean };
export const tebakSave = createStore(
  "nm-tebak-gambar-v1",
  { days: {} as Record<string, TebakDay>, streak: 0, best: 0, lastSolved: 0 },
  (r) => {
    const days: Record<string, TebakDay> = {};
    for (const [k, v] of Object.entries((r.days as Record<string, Record<string, unknown>>) ?? {})) {
      if (!v || typeof v !== "object") continue;
      days[k] = {
        guesses: Array.isArray(v.guesses) ? v.guesses.filter((g): g is number => typeof g === "number") : [],
        done: v.done === true,
        solved: v.solved === true,
      };
    }
    return { days, streak: num(r.streak), best: num(r.best), lastSolved: num(r.lastSolved) };
  }
);

/** Sound on or off, shared by every game. */
export const soundSave = createStore("nm-sound-v1", { muted: false }, (r) => ({ muted: r.muted === true }));
