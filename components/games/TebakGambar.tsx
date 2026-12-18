"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { sound } from "@/lib/angklung";
import { tebakSave, type TebakDay } from "@/lib/game-saves";
import { useStored } from "@/lib/game-store";
import { ALL_TILES, SUIT_BY_ID, SUITS, type SuitId } from "@/lib/tiles";
import { focusFor, puzzleFor, useToday, type Puzzle } from "./daily";
import { bringIntoView, gameUrl, shareScore, SoundToggle, UH, uniformSrc, useMuted, UW } from "./shared";

/*
 * Tebak Gambar ("guess the picture"): one close-up a day of one of the 47
 * tiles. Pick a suit, then a tile. Each wrong guess zooms out, and says
 * whether the suit was right (and, for numbered suits, higher or lower).
 * Six guesses. The day's guesses and the streak are saved on the device.
 */

const MAX = 6;
const ZOOMS = [3.4, 2.7, 2.15, 1.7, 1.33, 1];
const NUMBERED = new Set<SuitId>(["angklung", "aksara", "landmarks", "buah"]);

type Feedback = "right" | "up" | "down" | "suit" | "miss";
const FEEDBACK: Record<Feedback, { label: string; emoji: string }> = {
  right: { label: "That’s it", emoji: "🟩" },
  up: { label: "Right suit · higher", emoji: "🟨" },
  down: { label: "Right suit · lower", emoji: "🟨" },
  suit: { label: "Right suit", emoji: "🟨" },
  miss: { label: "Wrong suit", emoji: "⬛" },
};

const indexInSuit = (i: number) => SUIT_BY_ID[ALL_TILES[i].suitId].tiles.indexOf(ALL_TILES[i]);

function feedback(guess: number, answer: number): Feedback {
  if (guess === answer) return "right";
  const g = ALL_TILES[guess];
  const a = ALL_TILES[answer];
  if (g.suitId !== a.suitId) return "miss";
  if (!NUMBERED.has(a.suitId)) return "suit";
  return indexInSuit(answer) > indexInSuit(guess) ? "up" : "down";
}

/** Could tile i still be the answer, given the feedback so far? */
function stillPossible(i: number, guesses: number[], answer: number) {
  for (const g of guesses) {
    if (g === i) return false;
    const fb = feedback(g, answer);
    const sameSuit = ALL_TILES[g].suitId === ALL_TILES[i].suitId;
    if (fb === "miss" && sameSuit) return false;
    if (fb !== "miss" && !sameSuit) return false;
    if (fb === "up" && indexInSuit(i) <= indexInSuit(g)) return false;
    if (fb === "down" && indexInSuit(i) >= indexInSuit(g)) return false;
  }
  return true;
}

const NO_DAY: TebakDay = { guesses: [], done: false, solved: false };

function until(next: number) {
  const s = Math.max(0, Math.floor(next / 1000));
  return `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export function TebakGambar() {
  const today = useToday();
  const saved = useStored(tebakSave);
  const muted = useMuted();
  const [practice, setPractice] = useState<{ p: Puzzle; guesses: number[] } | null>(null);
  const [suit, setSuit] = useState<SuitId | null>(null);
  const [now, setNow] = useState(0);
  const [shared, setShared] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);

  const daily = today ? puzzleFor(today) : null;
  const puzzle = practice?.p ?? daily;
  const record = saved.days[String(today)] ?? NO_DAY;
  const guesses = practice ? practice.guesses : record.guesses;
  const answer = puzzle?.tile ?? 0;
  const solved = !!puzzle && guesses.includes(answer);
  const done = solved || guesses.length >= MAX;
  const level = done ? ZOOMS.length - 1 : Math.min(guesses.length, ZOOMS.length - 1);
  const tile = ALL_TILES[answer];
  const streak = saved.lastSolved >= today - 1 ? saved.streak : 0;

  const guess = (i: number) => {
    if (!puzzle || done || guesses.includes(i)) return;
    const next = [...guesses, i];
    const ok = i === answer;
    const over = ok || next.length >= MAX;
    if (!muted) {
      sound.unlock();
      if (ok) sound.win();
      else if (over) sound.end(false);
      else sound.miss();
    }
    if (practice) {
      setPractice({ ...practice, guesses: next });
    } else {
      const prev = tebakSave.load();
      const days = { ...prev.days, [String(today)]: { guesses: next, done: over, solved: ok } };
      // keep the last month of days
      for (const k of Object.keys(days)
        .map(Number)
        .sort((a, b) => b - a)
        .slice(30))
        delete days[String(k)];
      const patch: Partial<typeof prev> = { days };
      if (over && ok) {
        patch.streak = prev.lastSolved === today - 1 ? prev.streak + 1 : 1;
        patch.best = Math.max(prev.best, patch.streak);
        patch.lastSolved = today;
      } else if (over) {
        patch.streak = 0;
      }
      tebakSave.save(patch);
    }
    if (over) setTimeout(() => bringIntoView(root.current?.querySelector(".g-card"), "top"), 450);
  };

  const startPractice = () => {
    let t = Math.floor(Math.random() * ALL_TILES.length);
    if (t === daily?.tile) t = (t + 1) % ALL_TILES.length;
    setPractice({ p: { tile: t, ...focusFor(Math.random) }, guesses: [] });
    setSuit(null);
    if (!muted) sound.shuffle();
  };

  const share = async () => {
    const row = guesses.map((g) => FEEDBACK[feedback(g, answer)].emoji).join("");
    const res = await shareScore("Tebak Gambar", `Tebak Gambar #${today} · ${solved ? guesses.length : "X"}/${MAX}\n${row}`, gameUrl("tebak-gambar"));
    if (res === "copied") {
      setShared("Copied");
      setTimeout(() => setShared(null), 2400);
    }
  };

  /* once today's tile is done, count down to the next one */
  const counting = done && !practice;
  useEffect(() => {
    if (!counting) return;
    const tick = () => setNow(Date.now());
    const id = setInterval(tick, 1000);
    const first = setTimeout(tick, 0);
    return () => {
      clearInterval(id);
      clearTimeout(first);
    };
  }, [counting]);
  const midnight = now ? new Date(new Date(now).getFullYear(), new Date(now).getMonth(), new Date(now).getDate() + 1).getTime() : 0;

  if (!puzzle) {
    return (
      <div className="game tg is-loading">
        <div className="g-card dark-card">
          <p className="eyebrow eyebrow-light">Tebak Gambar · Tile of the day</p>
          <h2>Which tile is this?</h2>
        </div>
        <div className="g-stage" />
      </div>
    );
  }

  const activeSuit = suit ?? (guesses.length ? ALL_TILES[guesses[guesses.length - 1]].suitId : null);
  const lastFb = guesses.length ? feedback(guesses[guesses.length - 1], answer) : null;

  return (
    <div className={`game tg ${done ? "is-done" : "is-guessing"} ${practice ? "is-practice" : ""}`} ref={root}>
      <div className="g-card dark-card reveal">
        <SoundToggle />
        <p className="eyebrow eyebrow-light">{practice ? "Tebak Gambar · Practice" : `Tebak Gambar · Tile of the day #${today}`}</p>

        {!done && (
          <div className="g-intro">
            <h2>
              Which tile <em>is this?</em>
            </h2>
            <p className="split-text tg-how">
              A close-up of one of the 47 tiles. Pick a suit, then a tile. Each wrong guess zooms out and tells you how close you are.
            </p>
            {!practice && streak > 0 && (
              <p className="tg-streak">
                <strong>{streak}</strong> day streak
              </p>
            )}
          </div>
        )}

        {done && (
          <div className="g-result tg-result">
            <h2>{solved ? (guesses.length === 1 ? "First guess. Sharp eyes." : `Got it in ${guesses.length}.`) : "Not this time."}</h2>
            <div className="tg-reveal">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={uniformSrc(tile.file)} width={UW} height={UH} alt="" />
              <div>
                <p className="tg-reveal-name">{tile.name}</p>
                <p className="tg-reveal-note">
                  {tile.note} · {SUIT_BY_ID[tile.suitId].name}
                </p>
                <Link href={`/tiles/${tile.slug}`} className="tg-reveal-link">
                  Read its story <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
            {!practice && (
              <ul className="g-tally">
                <li>
                  <strong>{streak}</strong> day streak
                </li>
                <li>
                  <strong>{saved.best}</strong> best
                </li>
                <li>
                  next tile in <strong className="tg-next">{midnight ? until(midnight - now) : "–"}</strong>
                </li>
              </ul>
            )}
            <div className="g-actions">
              {!practice && (
                <button type="button" className="btn" onClick={share}>
                  {shared ?? "Share result"}
                </button>
              )}
              <button type="button" className={practice ? "btn" : "btn btn-outline-light"} onClick={startPractice}>
                {practice ? "Another tile" : "Practice round"}
              </button>
            </div>
            {practice && (
              <p className="g-links">
                <button
                  type="button"
                  className="tg-back"
                  onClick={() => {
                    setPractice(null);
                    setSuit(null);
                  }}
                >
                  Back to today’s tile
                </button>
              </p>
            )}
          </div>
        )}

        <ol className="tg-guesses" aria-label="Your guesses">
          {Array.from({ length: MAX }, (_, k) => {
            const g = guesses[k];
            if (g === undefined) return <li key={k} className="is-empty" aria-hidden="true" />;
            const fb = feedback(g, answer);
            const t = ALL_TILES[g];
            return (
              <li key={k} className={`is-${fb}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={uniformSrc(t.file)} width={UW} height={UH} alt="" />
                <span className="tg-g-name">{t.name}</span>
                <span className="tg-g-fb">
                  {fb === "up" ? "↑ " : fb === "down" ? "↓ " : ""}
                  {FEEDBACK[fb].label}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="g-stage reveal">
        <div className="tg-play">
          <div className={`tg-lens ${done ? (solved ? "is-solved" : "is-failed") : ""}`} style={{ ["--ar" as string]: tile.w / tile.h }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={`${answer}-${puzzle.fx}`}
              src={tile.src}
              width={tile.w}
              height={tile.h}
              alt={done ? `${tile.name}: ${tile.note}` : "A close-up of the mystery tile"}
              draggable={false}
              style={{ transformOrigin: `${puzzle.fx * 100}% ${puzzle.fy * 100}%`, transform: `scale(${ZOOMS[level]})` }}
            />
            {!done && (
              <span className="tg-zoom" aria-hidden="true">
                Guess {guesses.length + 1} of {MAX}
              </span>
            )}
            {!done && lastFb && lastFb !== "right" && (
              <span key={guesses.length} className={`tg-fb is-${lastFb}`} aria-live="polite">
                {lastFb === "up" ? "↑ " : lastFb === "down" ? "↓ " : ""}
                {FEEDBACK[lastFb].label}
              </span>
            )}
          </div>

          {!done && (
            <div className="tg-picker">
              <div className="tg-suits" role="group" aria-label="Pick a suit">
                {SUITS.map((st) => {
                  const open = st.tiles.some((t) => stillPossible(ALL_TILES.indexOf(t), guesses, answer));
                  return (
                    <button
                      key={st.id}
                      type="button"
                      className={`tg-suit ${activeSuit === st.id ? "is-active" : ""} ${open ? "" : "is-out"}`}
                      aria-pressed={activeSuit === st.id}
                      onClick={() => {
                        setSuit(st.id);
                        if (!muted) sound.tap();
                      }}
                    >
                      <span className="han" aria-hidden="true">
                        {st.han}
                      </span>
                      {st.name}
                    </button>
                  );
                })}
              </div>
              <div className="tg-tiles" key={activeSuit ?? "none"}>
                {activeSuit ? (
                  SUIT_BY_ID[activeSuit].tiles.map((t, k) => {
                    const i = ALL_TILES.indexOf(t);
                    const tried = guesses.includes(i);
                    const open = stillPossible(i, guesses, answer);
                    return (
                      <button
                        key={t.slug}
                        type="button"
                        className={`tg-tile ${tried ? "is-tried" : ""} ${open ? "" : "is-out"}`}
                        style={{ ["--i" as string]: k }}
                        disabled={tried}
                        title={open ? t.name : `${t.name} (ruled out)`}
                        aria-label={`Guess ${t.name}${open ? "" : ", ruled out"}`}
                        onClick={() => guess(i)}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={uniformSrc(t.file)} width={UW} height={UH} alt="" draggable={false} />
                      </button>
                    );
                  })
                ) : (
                  <p className="tg-prompt">Pick a suit, then the tile you think it is.</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
