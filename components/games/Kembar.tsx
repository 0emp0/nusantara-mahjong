"use client";

import Link from "next/link";
import { useEffect, useEffectEvent, useReducer, useRef, useState } from "react";
import { sound } from "@/lib/angklung";
import { kembarSave } from "@/lib/game-saves";
import { useStored } from "@/lib/game-store";
import { ALL_TILES } from "@/lib/tiles";
import { bringIntoView, fmtTime, gameUrl, shareScore, shuffled, SoundToggle, TILE_BY_FILE, UH, uniformSrc, useMuted, UW } from "./shared";

/*
 * Kembar ("twins"): a memory game. Sixteen tiles lie face down on their
 * paisley backs; turn two at a time to find the eight pairs. Every pair found
 * names its tile, and the result links to each one's page.
 */

const PAIRS = 8;
const MISMATCH_MS = 850;

type Card = { id: number; file: string };
type Phase = "ready" | "play" | "won";
type State = {
  phase: Phase;
  deal: number;
  cards: Card[];
  /** face-up cards that aren't matched yet (at most two) */
  up: number[];
  /** matched designs, in the order found */
  found: string[];
  moves: number;
  misses: number;
  combo: number;
  bestCombo: number;
  startedAt: number;
  endedAt: number;
};

type Action = { type: "deal"; cards: Card[] } | { type: "flip"; id: number; now: number } | { type: "hide" };

/** Eight designs, no more than two from any suit, each twice, shuffled. */
function newDeck(): Card[] {
  const perSuit: Record<string, number> = {};
  const picks: string[] = [];
  for (const t of shuffled(ALL_TILES)) {
    if ((perSuit[t.suitId] ?? 0) >= 2) continue;
    perSuit[t.suitId] = (perSuit[t.suitId] ?? 0) + 1;
    picks.push(t.file);
    if (picks.length === PAIRS) break;
  }
  return shuffled([...picks, ...picks]).map((file, id) => ({ id, file }));
}

const EMPTY: State = { phase: "ready", deal: 0, cards: [], up: [], found: [], moves: 0, misses: 0, combo: 0, bestCombo: 0, startedAt: 0, endedAt: 0 };

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "deal":
      return { ...EMPTY, deal: s.deal + 1, cards: a.cards };
    case "hide":
      return s.up.length === 2 ? { ...s, up: [] } : s;
    case "flip": {
      if (s.phase === "won") return s;
      const card = s.cards[a.id];
      if (!card || s.found.includes(card.file) || s.up.includes(a.id)) return s;
      // a third tap turns a mismatched pair straight back down
      const up = s.up.length === 2 ? [a.id] : [...s.up, a.id];
      const started = s.phase === "ready" ? { phase: "play" as const, startedAt: a.now } : {};
      if (up.length < 2) return { ...s, ...started, up };
      const [x, y] = up.map((id) => s.cards[id]);
      const moves = s.moves + 1;
      if (x.file !== y.file) return { ...s, ...started, up, moves, misses: s.misses + 1, combo: 0 };
      const found = [...s.found, x.file];
      const combo = s.combo + 1;
      const won = found.length === PAIRS;
      return {
        ...s,
        ...started,
        up: [],
        found,
        moves,
        combo,
        bestCombo: Math.max(s.bestCombo, combo),
        ...(won ? { phase: "won" as const, endedAt: a.now } : {}),
      };
    }
  }
}

const starsFor = (moves: number) => (moves <= 12 ? 3 : moves <= 16 ? 2 : 1);

export function Kembar() {
  const saved = useStored(kembarSave);
  const muted = useMuted();
  const [s, dispatch] = useReducer(reducer, EMPTY, (e) => ({ ...e, deal: 1, cards: newDeck() }));
  const [now, setNow] = useState(0);
  const [best, setBest] = useState({ moves: 0, time: 0 });
  const [shared, setShared] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);

  const secs = s.phase === "won" ? (s.endedAt - s.startedAt) / 1000 : s.phase === "play" && now ? Math.max(0, (now - s.startedAt) / 1000) : 0;
  const last = s.found.length ? TILE_BY_FILE[s.found[s.found.length - 1]] : null;

  /** `at`: the event's timestamp, on the same clock as performance.now() */
  const flip = (id: number, at: number) => {
    const card = s.cards[id];
    if (s.phase === "won" || s.found.includes(card.file) || s.up.includes(id)) return;
    if (!muted) {
      if (s.phase === "ready") sound.unlock();
      const other = s.up.length === 1 ? s.cards[s.up[0]] : null;
      if (other && other.file === card.file) sound.match(s.combo + 1);
      else sound.flip();
    }
    if (s.phase === "ready") setBest({ moves: kembarSave.load().bestMoves, time: kembarSave.load().bestTime });
    dispatch({ type: "flip", id, now: at });
  };

  const deal = () => {
    if (!muted) sound.shuffle();
    setShared(null);
    dispatch({ type: "deal", cards: newDeck() });
  };

  /* a mismatch turns back over after a beat */
  useEffect(() => {
    if (s.up.length !== 2) return;
    const id = setTimeout(() => dispatch({ type: "hide" }), MISMATCH_MS);
    return () => clearTimeout(id);
  }, [s.up]);

  /* the clock ticks once a second while playing */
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

  /* a clear: save it, celebrate, show the result */
  const finish = useEffectEvent(() => {
    const prev = kembarSave.load();
    const time = Math.floor((s.endedAt - s.startedAt) / 1000);
    kembarSave.save({
      bestMoves: prev.bestMoves ? Math.min(prev.bestMoves, s.moves) : s.moves,
      bestTime: prev.bestTime ? Math.min(prev.bestTime, time) : time,
      wins: prev.wins + 1,
    });
    if (!muted) setTimeout(() => sound.win(), 350);
    bringIntoView(root.current?.querySelector(".g-card"), "top");
  });
  useEffect(() => {
    if (s.phase === "won") finish();
  }, [s.phase]);

  const share = async () => {
    const res = await shareScore(
      "Kembar",
      `I found all eight pairs of Nusantara mahjong tiles in ${s.moves} turns (${fmtTime(secs)}). ${"◆".repeat(starsFor(s.moves))}`,
      gameUrl("kembar")
    );
    if (res === "copied") {
      setShared("Link copied");
      setTimeout(() => setShared(null), 2400);
    }
  };

  let say = "";
  if (s.up.length === 2) say = "Not a pair.";
  else if (last && s.phase !== "ready") say = `Pair found: ${last.name}. ${s.found.length} of ${PAIRS}.`;
  if (s.phase === "won") say = `All pairs found in ${s.moves} turns.`;

  return (
    <div className={`game km is-${s.phase} ${s.phase === "play" ? "is-live" : ""}`} ref={root}>
      <div className="g-card dark-card reveal">
        <SoundToggle />
        {s.phase === "ready" && (
          <div className="g-intro">
            <p className="eyebrow eyebrow-light">Kembar · Find the pairs</p>
            <h2>
              Sixteen tiles. <em>Eight twins.</em>
            </h2>
            <p className="split-text g-lede">
              Turn two tiles over. A pair stays face up; anything else turns back, so remember where you saw it. Every pair you find
              tells you what’s on it.
            </p>
            <ul className="spotlight-list g-rules">
              <li>Tap any tile to start the clock</li>
              <li>
                Twelve turns or fewer earns <b>three stars</b>
              </li>
              <li>A new mix of tiles every game</li>
            </ul>
            {saved.wins > 0 && (
              <p className="g-best g-best-solo">
                Your best <strong>{saved.bestMoves}</strong> turns · <strong>{fmtTime(saved.bestTime)}</strong>
              </p>
            )}
          </div>
        )}

        {s.phase === "play" && (
          <div className="g-hud">
            <p className="eyebrow eyebrow-light g-hud-eyebrow">Kembar</p>
            <p className="g-score">
              <span key={s.found.length} className="g-score-n">
                {s.found.length}
                <small>/{PAIRS}</small>
              </span>
              <span className="g-label">pairs</span>
            </p>
            <dl className="g-stats">
              <div>
                <dt>Turns</dt>
                <dd key={s.moves}>{s.moves}</dd>
              </div>
              <div>
                <dt>Time</dt>
                <dd>{fmtTime(secs)}</dd>
              </div>
              <div className={`g-stat-extra ${s.combo >= 2 ? "is-hot" : ""}`}>
                <dt>In a row</dt>
                <dd key={s.combo}>{s.combo}</dd>
              </div>
            </dl>
            <div className="km-found g-stat-extra">
              <p className="g-label">Found so far</p>
              <ol>
                {Array.from({ length: PAIRS }, (_, i) => {
                  const f = s.found[i];
                  return (
                    <li key={i} className={f ? "is-found" : ""}>
                      {f && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={uniformSrc(f)} width={UW} height={UH} alt={TILE_BY_FILE[f].name} draggable={false} />
                      )}
                    </li>
                  );
                })}
              </ol>
              {last && (
                <p className="km-last" key={last.file}>
                  <strong>{last.name}</strong> {last.note}
                </p>
              )}
            </div>
          </div>
        )}

        {s.phase === "won" && (
          <div className="g-result">
            <p className="eyebrow eyebrow-light">Selesai · All pairs found</p>
            <div className="g-final">
              <span className="g-final-n">{s.moves}</span>
              <span className="g-final-side">
                {best.moves > 0 && s.moves < best.moves ? <span className="g-new">New best</span> : null}
                {best.moves === 0 && <span className="g-new">First clear</span>}
                <span className="g-label">turns</span>
              </span>
            </div>
            <p className="km-stars" aria-label={`${starsFor(s.moves)} of 3 stars`}>
              {[1, 2, 3].map((i) => (
                <i key={i} className={i <= starsFor(s.moves) ? "on" : ""} style={{ ["--i" as string]: i }} />
              ))}
              <span>{s.moves <= 12 ? "Sharp memory." : s.moves <= 16 ? "Nicely done." : "Every pair found."}</span>
            </p>
            <ul className="g-tally">
              <li>
                <strong>{fmtTime(secs)}</strong> time
              </li>
              <li>
                <strong>{s.misses}</strong> misses
              </li>
              <li>
                <strong>{s.bestCombo}</strong> in a row
              </li>
            </ul>
            <div className="km-haul">
              <p className="g-label">Your eight tiles · tap one for its story</p>
              <ol>
                {s.found.map((f) => {
                  const t = TILE_BY_FILE[f];
                  return (
                    <li key={f}>
                      <Link href={`/tiles/${t.slug}`} title={`${t.name}: ${t.note}`}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={uniformSrc(f)} width={UW} height={UH} alt={t.name} draggable={false} />
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </div>
            <div className="g-actions">
              <button type="button" className="btn" onClick={deal}>
                Play again
              </button>
              <button type="button" className="btn btn-outline-light" onClick={share}>
                {shared ?? "Share score"}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="g-stage reveal">
        <div className="km-board">
          <div className="km-grid" key={s.deal}>
            {s.cards.map((c, i) => {
              const matched = s.found.includes(c.file);
              const up = matched || s.up.includes(c.id);
              const t = TILE_BY_FILE[c.file];
              return (
                <button
                  key={c.id}
                  type="button"
                  className={`km-card ${up ? "is-up" : ""} ${matched ? "is-matched" : ""} ${s.up.length === 2 && s.up.includes(c.id) ? "is-miss" : ""}`}
                  style={{ ["--i" as string]: i }}
                  aria-label={up ? t.name : `Tile ${i + 1}, face down`}
                  aria-pressed={up}
                  onClick={(e) => flip(c.id, e.timeStamp)}
                >
                  <span className="flip-inner">
                    <span className="flip-face km-face">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={uniformSrc(c.file)} width={UW} height={UH} alt="" draggable={false} />
                    </span>
                    <span className="flip-face flip-back" />
                  </span>
                </button>
              );
            })}
          </div>
          {s.phase !== "ready" && last && s.phase === "play" && (
            <span key={`found${s.found.length}`} className="g-toast is-found" aria-hidden="true">
              {last.name}
            </span>
          )}
        </div>
        <div className="g-tools">
          <span className="g-tools-note">{s.phase === "ready" ? "Tap any tile to begin" : s.phase === "won" ? "All pairs found" : `${PAIRS - s.found.length} ${PAIRS - s.found.length === 1 ? "pair" : "pairs"} to go`}</span>
          <button type="button" className="g-tool" onClick={deal}>
            New tiles
          </button>
        </div>
      </div>

      <p className="g-sr" aria-live="polite">
        {say}
      </p>
    </div>
  );
}
