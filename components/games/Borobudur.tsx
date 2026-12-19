"use client";

import Link from "next/link";
import { useEffect, useEffectEvent, useReducer, useRef, useState } from "react";
import { sound } from "@/lib/angklung";
import { borobudurSave } from "@/lib/game-saves";
import { useStored } from "@/lib/game-store";
import { arrange, findPair, freeSlots, isFree, reshuffle, TEMPLE, TEMPLE_LAYERS, type Face } from "@/lib/solitaire";
import { ALL_TILES, SUIT_BY_ID } from "@/lib/tiles";
import { bringIntoView, fmtTime, gameUrl, reduceMotion, shareScore, shuffled, SoundToggle, TILE_BY_FILE, UH, uniformSrc, useMuted, UW } from "./shared";

/*
 * Borobudur: tile solitaire on a stepped temple of 46 tiles. Lift off two free
 * matching tiles at a time until the temple is clear. Any flower matches any
 * flower and any fruit any fruit. Every design is on exactly two tiles, so the
 * temple clears whichever pairs are lifted first (lib/solitaire). Shuffle just
 * mixes up the faces for a fresh look.
 */

const COMBO_MS = 4000;
const HINT_MS = 1900;

const REGULAR = ALL_TILES.filter((t) => ["angklung", "aksara", "landmarks", "komodo", "angin"].includes(t.suitId));

/**
 * 23 pairs, each match key on exactly two tiles so the temple can't dead-end:
 * two different flowers, two different fruits, then 21 designs.
 */
function templeFaces(): Face[] {
  const pairs: [Face, Face][] = [];
  const fl = shuffled(SUIT_BY_ID.bunga.tiles).map((t) => ({ file: t.file, key: "bunga" }));
  const fr = shuffled(SUIT_BY_ID.buah.tiles).map((t) => ({ file: t.file, key: "buah" }));
  pairs.push([fl[0], fl[1]], [fr[0], fr[1]]);
  const perSuit: Record<string, number> = {};
  const kinds: string[] = [];
  for (const t of shuffled(REGULAR)) {
    if ((perSuit[t.suitId] ?? 0) >= 5) continue;
    perSuit[t.suitId] = (perSuit[t.suitId] ?? 0) + 1;
    kinds.push(t.file);
    if (kinds.length === 21) break;
  }
  for (const file of kinds) {
    const f = { file, key: file };
    pairs.push([f, f]);
  }
  const placed = arrange(
    TEMPLE.map((_, i) => i),
    pairs
  );
  if (!placed) throw new Error("no deal");
  return TEMPLE.map((_, i) => placed.get(i)!);
}

type Phase = "ready" | "play" | "won";
type State = {
  phase: Phase;
  deal: number;
  faces: Face[];
  present: boolean[];
  sel: number | null;
  history: [number, number][];
  moves: number;
  hints: number;
  shuffles: number;
  /** bumps on every shuffle, so the faces animate in */
  shuffleId: number;
  settled: boolean;
  combo: number;
  lastAt: number;
  startedAt: number;
  endedAt: number;
  hint: [number, number] | null;
};

type Action =
  | { type: "deal"; faces: Face[] }
  | { type: "tap"; i: number; now: number }
  | { type: "hint"; pair: [number, number] }
  | { type: "clearHint" }
  | { type: "undo" }
  | { type: "shuffle"; faces: Face[]; present: boolean[]; settled: boolean; now: number };

const fresh = (faces: Face[], deal: number): State => ({
  phase: "ready",
  deal,
  faces,
  present: TEMPLE.map(() => true),
  sel: null,
  history: [],
  moves: 0,
  hints: 0,
  shuffles: 0,
  shuffleId: 0,
  settled: false,
  combo: 0,
  lastAt: 0,
  startedAt: 0,
  endedAt: 0,
  hint: null,
});

const start = (s: State, now: number) => (s.phase === "ready" ? { phase: "play" as const, startedAt: now } : {});

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "deal":
      return fresh(a.faces, s.deal + 1);
    case "tap": {
      const { i } = a;
      if (s.phase === "won" || !s.present[i] || !isFree(i, s.present)) return s;
      if (s.sel === null || s.sel === i) return { ...s, ...start(s, a.now), sel: s.sel === i ? null : i };
      if (s.faces[s.sel].key !== s.faces[i].key) return { ...s, ...start(s, a.now), sel: i };
      const present = [...s.present];
      present[i] = present[s.sel] = false;
      const won = !present.some(Boolean);
      const combo = a.now - s.lastAt < COMBO_MS ? s.combo + 1 : 1;
      return {
        ...s,
        ...start(s, a.now),
        present,
        sel: null,
        hint: null,
        history: [...s.history, [s.sel, i]],
        moves: s.moves + 1,
        combo,
        lastAt: a.now,
        ...(won ? { phase: "won" as const, endedAt: a.now } : {}),
      };
    }
    case "hint":
      return { ...s, hint: a.pair, hints: s.hints + 1, sel: null };
    case "clearHint":
      return s.hint ? { ...s, hint: null } : s;
    case "undo": {
      if (!s.history.length || s.phase === "won") return s;
      const [x, y] = s.history[s.history.length - 1];
      const present = [...s.present];
      present[x] = present[y] = true;
      return { ...s, present, history: s.history.slice(0, -1), sel: null, hint: null, combo: 0 };
    }
    case "shuffle":
      return {
        ...s,
        ...start(s, a.now),
        faces: a.faces,
        present: a.present,
        // after a shuffle the old moves no longer line up
        history: [],
        sel: null,
        hint: null,
        shuffles: s.shuffles + 1,
        shuffleId: s.shuffleId + 1,
        settled: a.settled,
      };
  }
}

export function Borobudur() {
  const saved = useStored(borobudurSave);
  const muted = useMuted();
  const [s, dispatch] = useReducer(reducer, null, () => fresh(templeFaces(), 1));
  const [now, setNow] = useState(0);
  const [bestBefore, setBestBefore] = useState(0);
  const [shared, setShared] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const board = useRef<HTMLDivElement>(null);

  const free = new Set(freeSlots(s.present));
  const left = s.present.filter(Boolean).length;
  const pair = s.phase !== "won" && left ? findPair(s.present, s.faces) : null;
  const stuck = s.phase !== "won" && left > 0 && !pair;
  const hinted = new Set(s.hint ?? []);
  const secs = s.phase === "won" ? (s.endedAt - s.startedAt) / 1000 : s.phase === "play" && now ? Math.max(0, (now - s.startedAt) / 1000) : 0;

  /** `at`: the event's timestamp, on the same clock as performance.now() */
  const tap = (i: number, at: number) => {
    if (s.phase === "won" || !s.present[i]) return;
    if (!isFree(i, s.present)) {
      if (!muted) sound.blocked();
      if (!reduceMotion()) {
        board.current
          ?.querySelector(`[data-i="${i}"]`)
          ?.animate([{ translate: "0" }, { translate: "-4px" }, { translate: "4px" }, { translate: "-2px" }, { translate: "0" }], {
            duration: 280,
            easing: "ease-out",
          });
      }
      return;
    }
    const t = at;
    if (s.phase === "ready") setBestBefore(borobudurSave.load().best);
    if (!muted) {
      if (s.phase === "ready") sound.unlock();
      if (s.sel !== null && s.sel !== i && s.faces[s.sel].key === s.faces[i].key) {
        sound.match(t - s.lastAt < COMBO_MS ? s.combo + 1 : 1);
      } else sound.tap();
    }
    dispatch({ type: "tap", i, now: t });
  };

  const hint = () => {
    if (!pair) return;
    if (!muted) sound.tap();
    dispatch({ type: "hint", pair });
  };

  const doShuffle = (at: number) => {
    const r = reshuffle(s.present, s.faces);
    if (!r) return;
    if (!muted) sound.shuffle();
    dispatch({ type: "shuffle", faces: r.faces, present: r.present, settled: r.settled, now: at });
  };

  const deal = () => {
    if (!muted) sound.shuffle();
    setShared(null);
    dispatch({ type: "deal", faces: templeFaces() });
  };

  const share = async () => {
    const res = await shareScore(
      "Borobudur",
      `I cleared the Borobudur temple, 46 Nusantara mahjong tiles, in ${fmtTime(secs)}.`,
      gameUrl("borobudur")
    );
    if (res === "copied") {
      setShared("Link copied");
      setTimeout(() => setShared(null), 2400);
    }
  };

  /* the clock, once a second */
  useEffect(() => {
    if (s.phase !== "play") return;
    const tick = () => setNow(performance.now());
    const id = setInterval(tick, 1000);
    const first = setTimeout(tick, 0);
    return () => {
      clearInterval(id);
      clearTimeout(first);
    };
  }, [s.phase]);

  /* a hint glows for a moment */
  useEffect(() => {
    if (!s.hint) return;
    const id = setTimeout(() => dispatch({ type: "clearHint" }), HINT_MS);
    return () => clearTimeout(id);
  }, [s.hint]);

  /* the temple is clear */
  const finish = useEffectEvent(() => {
    const prev = borobudurSave.load();
    const time = Math.floor((s.endedAt - s.startedAt) / 1000);
    borobudurSave.save({ best: prev.best ? Math.min(prev.best, time) : time, wins: prev.wins + 1 });
    if (!muted) setTimeout(() => sound.win(), 300);
    bringIntoView(root.current?.querySelector(".g-card"), "top");
  });
  useEffect(() => {
    if (s.phase === "won") finish();
  }, [s.phase]);

  const timeNow = Math.floor(secs);
  const isBest = s.phase === "won" && (!bestBefore || timeNow < bestBefore);

  let say = "";
  if (stuck) say = "No pairs left to lift. Shuffle the rest.";
  else if (s.phase === "won") say = `Temple cleared in ${fmtTime(secs)}.`;
  else if (s.sel !== null) say = `${TILE_BY_FILE[s.faces[s.sel].file].name} picked up.`;
  else if (s.phase === "play") say = `${left / 2} pairs left.`;

  return (
    <div className={`game bb is-${s.phase} ${s.phase === "play" ? "is-live" : ""}`} ref={root}>
      <div className="g-card dark-card reveal">
        <SoundToggle />
        {s.phase === "ready" && (
          <div className="g-intro">
            <p className="eyebrow eyebrow-light">Borobudur · Tile solitaire</p>
            <h2>
              Clear the temple, <em>two tiles at a time.</em>
            </h2>
            <p className="split-text g-lede">
              Pick two matching tiles to lift them off. The clock starts with your first tap, and the dimmed tiles are still blocked.
              Start from the stupa and work down.
            </p>
            <ul className="spotlight-list g-rules">
              <li>
                Only <b>free</b> tiles lift: nothing on top, and the left or right side open
              </li>
              <li>
                Any <b>flower</b> matches any flower, any <b>fruit</b> any fruit
              </li>
              <li>Every temple can be cleared, whichever pairs you take first</li>
            </ul>
            {saved.wins > 0 && (
              <p className="g-best g-best-solo">
                Your best <strong>{fmtTime(saved.best)}</strong> · cleared {saved.wins} {saved.wins === 1 ? "time" : "times"}
              </p>
            )}
          </div>
        )}

        {s.phase === "play" && (
          <div className="g-hud">
            <p className="eyebrow eyebrow-light g-hud-eyebrow">Borobudur</p>
            <p className="g-score">
              <span key={left} className="g-score-n">
                {left / 2}
              </span>
              <span className="g-label">{left === 2 ? "pair left" : "pairs left"}</span>
            </p>
            <dl className="g-stats">
              <div>
                <dt>Time</dt>
                <dd>{fmtTime(secs)}</dd>
              </div>
              <div>
                <dt>Moves</dt>
                <dd key={s.moves}>{s.moves}</dd>
              </div>
              <div className={`g-stat-extra ${s.combo >= 3 ? "is-hot" : ""}`}>
                <dt>Quick run</dt>
                <dd key={s.combo}>{s.combo}</dd>
              </div>
            </dl>
            <div className="bb-meter g-stat-extra" aria-hidden="true">
              <i style={{ ["--done" as string]: (46 - left) / 46 }} />
            </div>
            <p className="g-keyhint">Matches within four seconds of each other climb the scale.</p>
          </div>
        )}

        {s.phase === "won" && (
          <div className="g-result">
            <p className="eyebrow eyebrow-light">Selesai · Temple cleared</p>
            <div className="g-final">
              <span className="g-final-n">{fmtTime(secs)}</span>
              <span className="g-final-side">
                {isBest && <span className="g-new">{bestBefore ? "New best" : "First clear"}</span>}
                <span className="g-label">time</span>
              </span>
            </div>
            <p className="g-next">All 46 tiles lifted, from the stupa down to the base.</p>
            <ul className="g-tally">
              <li>
                <strong>{s.moves}</strong> moves
              </li>
              <li>
                <strong>{s.hints}</strong> hints
              </li>
              <li>
                <strong>{s.shuffles}</strong> shuffles
              </li>
            </ul>
            <div className="g-actions">
              <button type="button" className="btn" onClick={deal}>
                New temple
              </button>
              <button type="button" className="btn btn-outline-light" onClick={share}>
                {shared ?? "Share time"}
              </button>
            </div>
            <p className="g-links">
              <Link href="/tiles">Meet every tile</Link>
              <Link href="/shop/nusantara-set">
                Play with the real set <span aria-hidden="true">→</span>
              </Link>
            </p>
          </div>
        )}
      </div>

      <div className="g-stage reveal">
        <div className="bb-wrap">
          <div className="bb-board" ref={board} key={s.deal} style={{ ["--layers" as string]: TEMPLE_LAYERS }}>
            {TEMPLE.map((slot, i) => {
              const face = s.faces[i];
              const here = s.present[i];
              const isFreeHere = here && free.has(i);
              const t = TILE_BY_FILE[face.file];
              return (
                <button
                  key={i}
                  type="button"
                  data-i={i}
                  className={`bb-tile ${here ? "" : "is-gone"} ${isFreeHere ? "is-free" : ""} ${s.sel === i ? "is-sel" : ""} ${hinted.has(i) ? "is-hint" : ""}`}
                  style={{
                    ["--x" as string]: slot.x / 2,
                    ["--y" as string]: slot.y / 2,
                    ["--z" as string]: slot.z,
                    ["--i" as string]: i,
                    zIndex: slot.z * 100 + slot.y * 5 + slot.x,
                  }}
                  tabIndex={here ? 0 : -1}
                  aria-hidden={!here}
                  aria-pressed={s.sel === i}
                  aria-label={`${t.name}${isFreeHere ? "" : ", blocked"}`}
                  onClick={(e) => tap(i, e.timeStamp)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img key={s.shuffleId} src={uniformSrc(face.file)} width={UW} height={UH} alt="" draggable={false} />
                </button>
              );
            })}

            {stuck && (
              <div className="bb-stuck">
                <p>No pairs left to lift.</p>
                <button type="button" className="btn btn-small" onClick={(e) => doShuffle(e.timeStamp)}>
                  Shuffle the rest
                </button>
              </div>
            )}
            {s.phase === "won" && (
              <div className="bb-done" aria-hidden="true">
                <span>Selesai!</span>
              </div>
            )}
          </div>
          {s.settled && s.phase === "play" && (
            <span key={`settle${s.shuffleId}`} className="g-toast is-found">
              The stacked tiles settled onto the base
            </span>
          )}
          {s.phase === "play" && s.combo >= 3 && (
            <span key={`combo${s.moves}`} className="g-toast is-bonus" aria-hidden="true">
              Quick run ×{s.combo}
            </span>
          )}
        </div>

        <div className="g-tools">
          <button type="button" className="g-tool" onClick={hint} disabled={!pair}>
            Hint
          </button>
          <button type="button" className="g-tool" onClick={() => dispatch({ type: "undo" })} disabled={!s.history.length || s.phase === "won"}>
            Undo
          </button>
          <button type="button" className="g-tool" onClick={(e) => doShuffle(e.timeStamp)} disabled={s.phase === "won" || left === 0}>
            Shuffle
          </button>
          <button type="button" className="g-tool" onClick={deal}>
            New temple
          </button>
        </div>
      </div>

      <p className="g-sr" aria-live="polite">
        {say}
      </p>
    </div>
  );
}
