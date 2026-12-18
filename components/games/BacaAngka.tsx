"use client";

import Link from "next/link";
import { useEffect, useEffectEvent, useLayoutEffect, useReducer, useRef, useState } from "react";
import { sound } from "@/lib/angklung";
import { asset } from "@/lib/asset";
import { bacaSave } from "@/lib/game-saves";
import { useStored } from "@/lib/game-store";
import { JAVANESE_NUMBERS, SUIT_BY_ID } from "@/lib/tiles";
import { bringIntoView, gameUrl, reduceMotion, shareScore, SoundToggle, useMuted } from "./shared";

/*
 * Baca Angka ("read the numbers"): 30 seconds of aksara Jawa tiles; tap the
 * number each one shows. Each tile has its Arabic numeral printed in the
 * corner. The game stacks the original tile over a copy with that numeral
 * painted out (tools/bare.py) and fades the original, so the corner number
 * fades numeral by numeral as the player learns each one.
 */

/* ---------- rules ---------- */

const ROUND_MS = 30_000;
const BEAT_MS = 640; // each beat of the 3-2-1
const MISS_MS = 950; // how long a missed tile shows its answer
const STREAK_EVERY = 5;
const STREAK_BONUS = 5;

/** Progress per numeral: 0 corner number shown, 1 fading, 2 hidden, 3 learned (read once with no hint). */
const LEARNED = 3;
const HINTS = [
  { label: "Number shown", pts: 1, opacity: 1 },
  { label: "Number fading", pts: 2, opacity: 0.24 },
  { label: "Read it yourself", pts: 3, opacity: 0 },
] as const;
const hintOf = (m: number) => HINTS[Math.min(m, 2)];

export const BACA_RANKS = [
  { min: 90, name: "Pujangga", en: "Poet" },
  { min: 65, name: "Juru tulis", en: "Scribe" },
  { min: 40, name: "Pembaca", en: "Reader" },
  { min: 20, name: "Pelajar", en: "Student" },
  { min: 0, name: "Pemula", en: "Beginner" },
];
const rankIndex = (score: number) => BACA_RANKS.findIndex((r) => score >= r.min);

const TILES = SUIT_BY_ID.aksara.tiles.map((t, k) => ({
  n: k + 1,
  face: t.src,
  bare: asset(`/assets/tiles/char-${k + 1}-bare.webp`),
  w: t.w,
  h: t.h,
}));
const DIGITS = TILES.map((t) => t.n);

/** The nine numerals in random order, not starting with `avoid` (no tile twice in a row). */
function bag(avoid = 0) {
  const a = [...DIGITS];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  if (a[0] === avoid) [a[0], a[1]] = [a[1], a[0]];
  return a;
}

/* ---------- game state ---------- */

type Phase = "idle" | "countdown" | "play" | "over";
type Read = { n: number; ok: boolean; pts: number; bonus: number };
type State = {
  phase: Phase;
  round: number;
  count: number;
  bag: number[];
  tile: number;
  /** bumps on every dealt tile; keys the tile so it deals in fresh */
  deal: number;
  score: number;
  streak: number;
  bestStreak: number;
  reads: Read[];
  mastery: number[];
  /** the wrong number picked, while the right answer is showing */
  missed: number | null;
  bestBefore: number;
};

type Action =
  | { type: "start"; bag: number[]; mastery: number[]; best: number }
  | { type: "beat" }
  | { type: "answer"; pick: number; fresh: number[] }
  | { type: "next"; fresh: number[] }
  | { type: "end" };

const IDLE: State = {
  phase: "idle",
  round: 0,
  count: 3,
  bag: [],
  tile: 5,
  deal: 0,
  score: 0,
  streak: 0,
  bestStreak: 0,
  reads: [],
  mastery: bacaSave.server().mastery,
  missed: null,
  bestBefore: 0,
};

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "start":
      return {
        ...IDLE,
        phase: "countdown",
        round: s.round + 1,
        deal: s.deal + 1,
        tile: a.bag[0],
        bag: a.bag.slice(1),
        mastery: a.mastery,
        bestBefore: a.best,
      };
    case "beat":
      if (s.phase !== "countdown") return s;
      return s.count > 1 ? { ...s, count: s.count - 1 } : { ...s, phase: "play" };
    case "answer": {
      if (s.phase !== "play" || s.missed !== null) return s;
      const k = s.tile - 1;
      if (a.pick !== s.tile) {
        return {
          ...s,
          streak: 0,
          missed: a.pick,
          reads: [...s.reads, { n: s.tile, ok: false, pts: 0, bonus: 0 }],
          mastery: s.mastery.map((m, i) => (i === k ? 0 : m)),
        };
      }
      const pts = hintOf(s.mastery[k]).pts;
      const streak = s.streak + 1;
      const bonus = streak % STREAK_EVERY === 0 ? STREAK_BONUS : 0;
      const [tile, ...rest] = s.bag.length ? s.bag : a.fresh;
      return {
        ...s,
        score: s.score + pts + bonus,
        streak,
        bestStreak: Math.max(s.bestStreak, streak),
        reads: [...s.reads, { n: s.tile, ok: true, pts, bonus }],
        mastery: s.mastery.map((m, i) => (i === k ? Math.min(m + 1, LEARNED) : m)),
        tile,
        bag: rest,
        deal: s.deal + 1,
      };
    }
    case "next": {
      if (s.missed === null) return s;
      const [tile, ...rest] = s.bag.length ? s.bag : a.fresh;
      return { ...s, missed: null, tile, bag: rest, deal: s.deal + 1 };
    }
    case "end":
      return s.phase === "play" ? { ...s, phase: "over", missed: null } : s;
  }
}

/* ---------- the game ---------- */

export function BacaAngka() {
  const saved = useStored(bacaSave);
  const muted = useMuted();
  const [s, dispatch] = useReducer(reducer, IDLE);
  const [secs, setSecs] = useState(ROUND_MS / 1000);
  const [shared, setShared] = useState<string | null>(null);

  const root = useRef<HTMLDivElement>(null);
  const tileEl = useRef<HTMLDivElement>(null);
  const pileEl = useRef<HTMLDivElement>(null);
  const barEl = useRef<HTMLElement>(null);
  const keys = useRef<(HTMLButtonElement | null)[]>([]);
  const flyFrom = useRef<DOMRect | null>(null);

  const playing = s.phase === "play";
  const live = s.phase === "countdown" || playing;
  const tile = TILES[s.tile - 1];
  const hint = s.missed !== null ? HINTS[0] : hintOf(s.mastery[s.tile - 1]);
  const correct = s.reads.filter((r) => r.ok);
  const last = s.reads.length ? s.reads[s.reads.length - 1] : null;
  const rank = rankIndex(s.score);

  /* --- actions --- */

  const start = () => {
    const now = bacaSave.load();
    if (!muted) sound.unlock();
    setSecs(ROUND_MS / 1000);
    setShared(null);
    dispatch({ type: "start", bag: bag(), mastery: now.mastery, best: now.best });
  };

  const answer = (pick: number) => {
    if (!playing || s.missed !== null) return;
    if (pick === s.tile) {
      flyFrom.current = tileEl.current?.getBoundingClientRect() ?? null;
      const streak = s.streak + 1;
      if (!muted) {
        sound.correct(streak);
        if (streak % STREAK_EVERY === 0) sound.bonus();
      }
      keys.current[pick - 1]
        ?.querySelector(".ba-key-glow")
        ?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: "ease-out" });
    } else {
      if (!muted) {
        sound.miss();
        navigator.vibrate?.(40);
      }
      if (!reduceMotion()) {
        keys.current[pick - 1]?.animate(
          [{ translate: "0" }, { translate: "-5px" }, { translate: "5px" }, { translate: "-3px" }, { translate: "0" }],
          { duration: 320, easing: "ease-out" }
        );
      }
    }
    dispatch({ type: "answer", pick, fresh: bag(s.tile) });
  };

  const share = async () => {
    const r = BACA_RANKS[rank];
    const res = await shareScore(
      "Baca Angka",
      `I scored ${s.score} in Baca Angka (${r.name}, "${r.en}"), reading Javanese numerals off mahjong tiles. Your turn:`,
      gameUrl("baca-angka")
    );
    if (res === "copied") {
      setShared("Link copied");
      setTimeout(() => setShared(null), 2400);
    }
  };

  /* --- the 3-2-1 --- */

  const onBeat = useEffectEvent(() => {
    if (!muted) sound.beat();
  });
  useEffect(() => {
    if (s.phase !== "countdown") return;
    onBeat();
    const id = setTimeout(() => dispatch({ type: "beat" }), BEAT_MS);
    return () => clearTimeout(id);
  }, [s.phase, s.count]);

  /* --- the clock: the bar is painted every frame without re-rendering; seconds re-render once a second --- */

  const onSecond = useEffectEvent((sec: number) => {
    setSecs(sec);
    if (sec > 0 && sec <= 5 && !muted) sound.tick();
  });
  const onGo = useEffectEvent(() => {
    if (!muted) sound.go();
  });
  useEffect(() => {
    if (s.phase !== "play") return;
    onGo();
    const bar = barEl.current;
    let endsAt = performance.now() + ROUND_MS;
    let left = ROUND_MS;
    let shown = ROUND_MS / 1000;
    let raf = 0;
    const frame = () => {
      left = Math.max(0, endsAt - performance.now());
      bar?.style.setProperty("--left", (left / ROUND_MS).toFixed(4));
      const sec = Math.ceil(left / 1000);
      if (sec !== shown) {
        shown = sec;
        onSecond(sec);
      }
      if (left <= 0) {
        dispatch({ type: "end" });
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    // a hidden tab pauses the clock rather than burning the round
    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (document.hidden) {
        left = Math.max(0, endsAt - performance.now());
      } else {
        endsAt = performance.now() + left;
        raf = requestAnimationFrame(frame);
      }
    };
    raf = requestAnimationFrame(frame);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [s.phase]);

  /* --- a miss shows the answer, then deals the next tile --- */

  useEffect(() => {
    if (s.phase !== "play" || s.missed === null) return;
    const avoid = s.tile;
    const id = setTimeout(() => dispatch({ type: "next", fresh: bag(avoid) }), MISS_MS);
    return () => clearTimeout(id);
  }, [s.phase, s.missed, s.tile]);

  /* --- keys 1 to 9 while playing --- */

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    if ((e.target as HTMLElement | null)?.closest?.("input, textarea, select, [contenteditable]")) return;
    const n = Number(e.key);
    if (Number.isInteger(n) && n >= 1 && n <= 9) {
      e.preventDefault();
      answer(n);
    }
  });
  useEffect(() => {
    if (s.phase !== "play") return;
    const h = (e: KeyboardEvent) => onKey(e);
    addEventListener("keydown", h);
    return () => removeEventListener("keydown", h);
  }, [s.phase]);

  /* --- a correct tile flies from the table onto the pile --- */

  useLayoutEffect(() => {
    const from = flyFrom.current;
    flyFrom.current = null;
    const el = pileEl.current?.lastElementChild as HTMLElement | null;
    if (!from || !el || reduceMotion()) return;
    const to = el.getBoundingClientRect();
    const r = Number(el.dataset.r) || 0;
    const dx = from.left + from.width / 2 - (to.left + to.width / 2);
    const dy = from.top + from.height / 2 - (to.top + to.height / 2);
    const k = from.width / el.offsetWidth;
    el.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${k}) rotate(0deg)` }, { transform: `rotate(${r}deg)` }], {
      duration: 440,
      easing: "cubic-bezier(0.3, 0.75, 0.2, 1)",
    });
  }, [correct.length]);

  /* --- end of a round: save progress, play the closing phrase --- */

  const finish = useEffectEvent(() => {
    const prev = bacaSave.load();
    bacaSave.save({ best: Math.max(prev.best, s.score), plays: prev.plays + 1, mastery: s.mastery });
    if (!muted) sound.end(s.score > s.bestBefore && s.score > 0);
  });
  useEffect(() => {
    if (s.phase === "over") finish();
  }, [s.phase]);

  /* --- keep the board in view: on start, the whole game; at the end, the result --- */

  useEffect(() => {
    if (s.phase === "countdown") bringIntoView(root.current);
    if (s.phase === "over") bringIntoView(root.current?.querySelector(".g-card"), "top");
  }, [s.phase]);

  /* --- fetch every tile image once the game is near the screen --- */

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        for (const t of TILES) {
          for (const src of [t.face, t.bare]) {
            const im = new Image();
            im.decoding = "async";
            im.src = src;
          }
        }
      },
      { rootMargin: "600px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* --- what a screen reader hears --- */

  let say = "";
  if (s.phase === "countdown") say = `Starting in ${s.count}`;
  else if (playing && s.missed !== null) say = `Not quite. That was ${s.tile}, ${JAVANESE_NUMBERS[s.tile - 1]}.`;
  else if (playing && last?.ok) say = `Correct, plus ${last.pts + last.bonus}.`;
  else if (s.phase === "over") say = `Time's up. ${s.score} points. ${BACA_RANKS[rank].en}.`;

  return (
    <div className={`game ba is-${s.phase} ${live ? "is-live" : ""}`} ref={root}>
      <div className="g-card dark-card reveal">
        <SoundToggle />
        {s.phase === "idle" && <Intro saved={saved} onStart={start} />}
        {live && <Hud score={s.score} secs={secs} streak={s.streak} mastery={s.mastery} playing={playing} barRef={barEl} />}
        {s.phase === "over" && <Result s={s} rank={rank} shared={shared} onAgain={start} onShare={share} />}
      </div>

      <div className="g-stage reveal">
        {s.phase === "idle" && <Demo />}

        {live && (
          <div className="ba-board">
            <div className="ba-table">
              <div className="ba-spot">
                <div
                  key={s.deal}
                  ref={tileEl}
                  className={`ba-tile ${s.phase === "countdown" ? "is-down" : ""} ${s.missed !== null ? "is-miss" : ""}`}
                >
                  <div className="flip-inner">
                    <div className="flip-face ba-face">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        className="ba-bare"
                        src={tile.bare}
                        width={tile.w}
                        height={tile.h}
                        alt={s.missed !== null ? `That tile is ${s.tile}` : "A tile numbered in angka Jawa"}
                        draggable={false}
                      />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        className="ba-corner"
                        src={tile.face}
                        width={tile.w}
                        height={tile.h}
                        alt=""
                        draggable={false}
                        style={{ opacity: hint.opacity }}
                      />
                    </div>
                    <div className="flip-face flip-back" />
                  </div>
                </div>

                <p className={`ba-hint ${s.missed !== null ? "is-miss" : ""}`} aria-hidden="true">
                  {s.missed !== null ? (
                    <>
                      That’s <b>{s.tile}</b> · {JAVANESE_NUMBERS[s.tile - 1]}
                    </>
                  ) : (
                    <>
                      <span className="ba-pips">
                        {[1, 2, 3].map((i) => (
                          <i key={i} className={i <= hint.pts ? "on" : ""} />
                        ))}
                      </span>
                      {hint.label} <b>+{hint.pts}</b>
                    </>
                  )}
                </p>

                {playing && last?.ok && (
                  <span key={`pop${s.reads.length}`} className="g-pop" aria-hidden="true">
                    +{last.pts}
                  </span>
                )}
                {playing && last?.ok && last.bonus > 0 && (
                  <span key={`bonus${s.reads.length}`} className="g-toast is-bonus" aria-hidden="true">
                    {s.streak} in a row <b>+{last.bonus}</b>
                  </span>
                )}
                {s.phase === "countdown" && (
                  <span key={`count${s.count}`} className="ba-count" aria-hidden="true">
                    <span className="ba-count-n">{s.count}</span>
                  </span>
                )}
                {playing && (
                  <span key={`go${s.round}`} className="g-toast is-go" aria-hidden="true">
                    Mulai!
                  </span>
                )}
              </div>

              <div className="ba-pile-wrap" aria-hidden="true">
                <div className="ba-pile" ref={pileEl}>
                  {correct.slice(-5).map((r, j, shown) => {
                    const i = correct.length - shown.length + j;
                    const rot = ((i * 47) % 15) - 7;
                    const t = TILES[r.n - 1];
                    return (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={i}
                        src={t.face}
                        width={t.w}
                        height={t.h}
                        alt=""
                        draggable={false}
                        data-r={rot}
                        style={{
                          ["--r" as string]: `${rot}deg`,
                          ["--x" as string]: `${((i * 29) % 11) - 5}px`,
                          ["--y" as string]: `${-Math.min(j, 4) * 3}px`,
                        }}
                      />
                    );
                  })}
                </div>
                <p className="ba-pile-n">
                  <strong>{correct.length}</strong> read
                </p>
              </div>
            </div>

            <div className={`ba-keys ${s.missed !== null ? "is-locked" : ""}`} role="group" aria-label="Which number is on the tile?">
              {DIGITS.map((n) => (
                <button
                  key={n}
                  ref={(el) => {
                    keys.current[n - 1] = el;
                  }}
                  type="button"
                  className={`ba-key ${s.missed !== null && n === s.tile ? "is-right" : ""} ${s.missed === n ? "is-wrong" : ""}`}
                  style={{ ["--i" as string]: n - 1 }}
                  disabled={!playing}
                  onClick={() => answer(n)}
                >
                  <span className="ba-key-glow" aria-hidden="true" />
                  {n}
                </button>
              ))}
            </div>
          </div>
        )}

        {s.phase === "over" && <Recap reads={s.reads} />}
      </div>

      <p className="g-sr" aria-live="polite">
        {say}
      </p>
    </div>
  );
}

/* ---------- pieces ---------- */

function Intro({ saved, onStart }: { saved: ReturnType<typeof bacaSave.load>; onStart: () => void }) {
  const played = saved.plays > 0;
  return (
    <div className="g-intro">
      <p className="eyebrow eyebrow-light">Baca Angka · Read the numbers</p>
      <h2>
        Thirty seconds. <em>Nine numerals.</em>
      </h2>
      <p className="split-text">
        A tile lands and you tap its number. The corner number helps at first, then fades as you learn each numeral, until you’re
        reading angka Jawa on your own.
      </p>
      <ul className="spotlight-list g-rules">
        <li>
          <b>+1</b> while the corner number shows, <b>+3</b> once you read the tile alone
        </li>
        <li>
          <b>+5</b> for every five in a row
        </li>
        <li>Tap the number, or type it on a keyboard</li>
      </ul>
      <div className="g-actions">
        <button type="button" className="btn" onClick={onStart}>
          {played ? "Play again" : "Start the clock"}
        </button>
        {played && (
          <p className="g-best">
            Your best <strong>{saved.best}</strong> · {BACA_RANKS[rankIndex(saved.best)].name}
          </p>
        )}
      </div>
      {played && <Learned mastery={saved.mastery} />}
    </div>
  );
}

function Hud({
  score,
  secs,
  streak,
  mastery,
  playing,
  barRef,
}: {
  score: number;
  secs: number;
  streak: number;
  mastery: number[];
  playing: boolean;
  barRef: React.Ref<HTMLElement>;
}) {
  const learned = mastery.filter((m) => m >= LEARNED).length;
  return (
    <div className="g-hud" data-low={playing && secs <= 5 ? "" : undefined}>
      <p className="eyebrow eyebrow-light g-hud-eyebrow">Baca Angka</p>
      <p className="g-score">
        <span key={score} className="g-score-n">
          {score}
        </span>
        <span className="g-label">points</span>
      </p>
      <div className="ba-clock">
        <span className="ba-timer">
          <i ref={barRef} />
        </span>
        <span className="ba-secs">{secs}s</span>
      </div>
      <dl className="g-stats">
        <div className={streak >= STREAK_EVERY ? "is-hot" : ""}>
          <dt>Streak</dt>
          <dd key={streak}>{streak}</dd>
        </div>
        <div className="g-stat-extra">
          <dt>Learned</dt>
          <dd>
            {learned}
            <small>/9</small>
          </dd>
        </div>
      </dl>
      <p className="g-keyhint">Keys 1–9 work too.</p>
    </div>
  );
}

function Result({
  s,
  rank,
  shared,
  onAgain,
  onShare,
}: {
  s: State;
  rank: number;
  shared: string | null;
  onAgain: () => void;
  onShare: () => void;
}) {
  const r = BACA_RANKS[rank];
  const next = rank > 0 ? BACA_RANKS[rank - 1] : null;
  const read = s.reads.filter((x) => x.ok).length;
  const missed = new Set(s.reads.filter((x) => !x.ok).map((x) => x.n));
  const isBest = s.score > s.bestBefore && s.score > 0;
  return (
    <div className="g-result">
      <p className="eyebrow eyebrow-light">Waktu habis · Time’s up</p>
      <div className="g-final">
        <span className="g-final-n">{s.score}</span>
        <span className="g-final-side">
          {isBest && <span className="g-new">New best</span>}
          <span className="g-label">points</span>
        </span>
      </div>
      <h2 className="g-rank">
        <em>{r.name}</em> <span>{r.en}</span>
      </h2>
      <p className="g-next">{next ? `${next.min - s.score} more points for ${next.name}.` : "That’s the top rank."}</p>
      <ul className="g-tally">
        <li>
          <strong>{read}</strong> read
        </li>
        <li>
          <strong>{s.reads.length - read}</strong> missed
        </li>
        <li>
          <strong>{s.bestStreak}</strong> best streak
        </li>
      </ul>
      <Learned mastery={s.mastery} missed={missed} />
      <div className="g-actions">
        <button type="button" className="btn" onClick={onAgain}>
          Play again
        </button>
        <button type="button" className="btn btn-outline-light" onClick={onShare}>
          {shared ?? "Share score"}
        </button>
      </div>
      <p className="g-links">
        <Link href="/tiles#angka-jawa">Javanese numeral cheat sheet</Link>
        <Link href="/shop/nusantara-set">
          Play with the real set <span aria-hidden="true">→</span>
        </Link>
      </p>
    </div>
  );
}

function Learned({ mastery, missed }: { mastery: number[]; missed?: Set<number> }) {
  const n = mastery.filter((m) => m >= LEARNED).length;
  return (
    <div className="ba-learned">
      <p className="ba-learned-head">
        <strong>{n} of 9</strong> numerals learned
      </p>
      <ol>
        {DIGITS.map((d, k) => {
          const learned = mastery[k] >= LEARNED;
          const miss = missed?.has(d);
          return (
            <li key={d} className={`${learned ? "is-learned" : ""} ${miss ? "is-missed" : ""}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={TILES[k].bare} width={TILES[k].w} height={TILES[k].h} alt="" loading="lazy" draggable={false} />
              <small>
                {d}
                <span className="g-sr">
                  {learned ? ", learned" : ", not learned yet"}
                  {miss ? ", missed this round" : ""}
                </span>
              </small>
            </li>
          );
        })}
      </ol>
      <p className="ba-learned-key">
        <span className="is-learned">Gold</span> you’ve read with no hint
        {missed && missed.size > 0 && (
          <>
            {" "}
            · <span className="is-missed">red</span> missed this round
          </>
        )}
      </p>
    </div>
  );
}

function Demo() {
  const [l, front, r] = [TILES[1], TILES[4], TILES[6]];
  return (
    <div className="ba-demo" aria-hidden="true">
      <div className="ba-demo-fan">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="ba-demo-side is-l" src={l.face} width={l.w} height={l.h} alt="" draggable={false} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="ba-demo-side is-r" src={r.face} width={r.w} height={r.h} alt="" draggable={false} />
        <div className="ba-demo-front">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="ba-bare" src={front.bare} width={front.w} height={front.h} alt="" draggable={false} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="ba-corner" src={front.face} width={front.w} height={front.h} alt="" draggable={false} />
        </div>
      </div>
      <p className="ba-demo-cap">This one is 5. Watch the corner: that’s the hint that fades.</p>
    </div>
  );
}

function Recap({ reads }: { reads: Read[] }) {
  return (
    <div className="g-recap">
      <p className="g-recap-title">
        This round <span>{reads.length ? `${reads.length} tiles` : "no tiles"}</span>
      </p>
      {reads.length ? (
        <ol className="ba-recap-tiles">
          {reads.map((r, i) => {
            const t = TILES[r.n - 1];
            return (
              <li key={i} className={r.ok ? "" : "is-miss"} style={{ ["--i" as string]: Math.min(i, 30) }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={t.face} width={t.w} height={t.h} alt={r.ok ? `${r.n}` : `${r.n}, missed`} draggable={false} />
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="g-recap-empty">The clock starts when the first tile turns over. Have another go.</p>
      )}
    </div>
  );
}
