/*
 * Tile solitaire on a stepped-temple layout, for the Borobudur game.
 *
 * Positions are in half-tile units with a layer number. A tile is free when no
 * tile on the layer above overlaps it and its left or right side is open.
 * Two free tiles with the same match key can be lifted off together.
 *
 * Deals are built backwards so every deal can be cleared: pairs of free tiles
 * are removed at random from the full layout, and each removed pair is then
 * given a matching pair of faces. Playing those removals forwards clears it.
 *
 * If every match key is on exactly two tiles, any order clears it too, so a
 * player can never get stuck. Each match lifts one of the planned pairs, and
 * taking tiles away only ever frees others, so the planned pairs still left
 * stay liftable in their planned order.
 */

export type Slot = { x: number; y: number; z: number };
export type Face = { file: string; key: string };

/**
 * Terraces rising to a single stupa, 46 tiles. The base has its corners
 * stepped in. The terrace above sits half a tile across, so each of its tiles
 * spans two below, and the stupa spans the two tiles of the round terrace.
 */
export const TEMPLE: Slot[] = (() => {
  const slots: Slot[] = [];
  /** `dx` 1 shifts the terrace half a tile right */
  const terrace = (z: number, c0: number, c1: number, r0: number, r1: number, stepCorners: boolean, dx = 0) => {
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        const corner = (r === r0 || r === r1) && (c === c0 || c === c1);
        if (stepCorners && corner) continue;
        slots.push({ x: c * 2 + dx, y: r * 2, z });
      }
    }
  };
  terrace(0, 0, 6, 0, 4, true); // 31: the base
  terrace(1, 1, 4, 1, 3, false, 1); // 12
  terrace(2, 2, 3, 2, 2, false, 1); // 2: the round terrace
  terrace(3, 3, 3, 2, 2, false); // 1: the stupa, across the two below
  return slots;
})();

export const TEMPLE_COLS = 7;
export const TEMPLE_ROWS = 5;
export const TEMPLE_LAYERS = 4;

/* neighbours, worked out once */
const overlaps = (a: Slot, b: Slot) => Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2;
const COVERED_BY = TEMPLE.map((t) => TEMPLE.flatMap((u, j) => (u.z === t.z + 1 && overlaps(t, u) ? [j] : [])));
const LEFT = TEMPLE.map((t) => TEMPLE.flatMap((u, j) => (u.z === t.z && u.x === t.x - 2 && Math.abs(u.y - t.y) < 2 ? [j] : [])));
const RIGHT = TEMPLE.map((t) => TEMPLE.flatMap((u, j) => (u.z === t.z && u.x === t.x + 2 && Math.abs(u.y - t.y) < 2 ? [j] : [])));

/** Is slot i free, given which slots still hold a tile? */
export function isFree(i: number, present: ArrayLike<boolean>) {
  if (COVERED_BY[i].some((j) => present[j])) return false;
  return !LEFT[i].some((j) => present[j]) || !RIGHT[i].some((j) => present[j]);
}

export function freeSlots(present: ArrayLike<boolean>) {
  const out: number[] = [];
  for (let i = 0; i < TEMPLE.length; i++) if (present[i] && isFree(i, present)) out.push(i);
  return out;
}

/** A removal order for the given slots in which every pair is free when it goes, or null. */
function removalOrder(slots: number[], rnd: () => number): [number, number][] | null {
  const present = Array.from({ length: TEMPLE.length }, () => false);
  for (const i of slots) present[i] = true;
  const order: [number, number][] = [];
  let left = slots.length;
  while (left > 0) {
    const free = freeSlots(present);
    if (free.length < 2) return null;
    const a = free.splice(Math.floor(rnd() * free.length), 1)[0];
    const b = free[Math.floor(rnd() * free.length)];
    order.push([a, b]);
    present[a] = present[b] = false;
    left -= 2;
  }
  return order;
}

/** Faces for `slots`, arranged so the board can be cleared. `pairs` must hold slots.length / 2 matching pairs. */
export function arrange(slots: number[], pairs: [Face, Face][], rnd: () => number = Math.random): Map<number, Face> | null {
  for (let attempt = 0; attempt < 400; attempt++) {
    const order = removalOrder(slots, rnd);
    if (!order) continue;
    const ps = [...pairs];
    for (let i = ps.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [ps[i], ps[j]] = [ps[j], ps[i]];
    }
    const out = new Map<number, Face>();
    order.forEach(([a, b], k) => {
      out.set(a, ps[k][0]);
      out.set(b, ps[k][1]);
    });
    return out;
  }
  return null;
}

/** Group faces into matching pairs (any two with the same key). */
export function pairUp(faces: Face[], rnd: () => number = Math.random): [Face, Face][] {
  const byKey = new Map<string, Face[]>();
  for (const f of faces) byKey.set(f.key, [...(byKey.get(f.key) ?? []), f]);
  const pairs: [Face, Face][] = [];
  for (const group of byKey.values()) {
    const g = [...group];
    for (let i = g.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [g[i], g[j]] = [g[j], g[i]];
    }
    for (let i = 0; i + 1 < g.length; i += 2) pairs.push([g[i], g[i + 1]]);
  }
  return pairs;
}

/** The base terrace, nearest the middle first. */
const BASE_FROM_CENTRE = TEMPLE.map((s, i) => ({ s, i }))
  .filter(({ s }) => s.z === 0)
  .sort((a, b) => Math.abs(a.s.x - 6) + Math.abs(a.s.y - 4) * 1.2 - (Math.abs(b.s.x - 6) + Math.abs(b.s.y - 4) * 1.2))
  .map(({ i }) => i);

/**
 * Shuffle the tiles still on the board into an order that can be cleared.
 * Usually that's a new arrangement of faces on the same spots. But if only
 * stacked tiles are left (a tile can never be lifted with the one beneath
 * it), no arrangement works, so the tiles settle onto the base terrace instead.
 */
export function reshuffle(present: boolean[], faces: Face[], rnd: () => number = Math.random) {
  const slots = present.flatMap((p, i) => (p ? [i] : []));
  const pairs = pairUp(
    slots.map((i) => faces[i]),
    rnd
  );
  let placed = arrange(slots, pairs, rnd);
  let settled = false;
  if (!placed) {
    placed = arrange(BASE_FROM_CENTRE.slice(0, slots.length), pairs, rnd);
    settled = true;
  }
  if (!placed) return null;
  const map = placed;
  return {
    present: TEMPLE.map((_, i) => map.has(i)),
    faces: TEMPLE.map((_, i) => map.get(i) ?? faces[i]),
    settled,
  };
}

/** Two free tiles that match, or null when the board is stuck. */
export function findPair(present: ArrayLike<boolean>, faces: (Face | undefined)[]): [number, number] | null {
  const seen = new Map<string, number>();
  for (const i of freeSlots(present)) {
    const k = faces[i]?.key;
    if (k === undefined) continue;
    const j = seen.get(k);
    if (j !== undefined) return [j, i];
    seen.set(k, i);
  }
  return null;
}
