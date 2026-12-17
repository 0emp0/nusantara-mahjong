"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  src: string;
  w: number;
  h: number;
  alt: string;
  /** start face down */
  startFlipped?: boolean;
  /** allow dragging sideways to spin the tile */
  drag?: boolean;
  className?: string;
  style?: React.CSSProperties;
  eager?: boolean;
};

/**
 * A tile that turns over to show the indigo paisley back. Tap/Enter toggles;
 * with `drag`, a sideways drag spins it and it snaps to the nearest face.
 */
export function FlipTile({ src, w, h, alt, startFlipped = false, drag = false, className = "", style, eager }: Props) {
  const [angle, setAngle] = useState(startFlipped ? 180 : 0);
  const [dragging, setDragging] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  const st = useRef({ active: false, moved: false, x: 0, start: 0, angle: startFlipped ? 180 : 0 });

  useEffect(() => {
    st.current.angle = angle;
  }, [angle]);

  const faceDown = Math.round(angle / 180) % 2 !== 0;

  return (
    <button
      ref={ref}
      type="button"
      className={`flip ${dragging ? "is-dragging" : ""} ${className}`}
      style={{ ...style, ["--ar" as string]: (w / h).toFixed(4) }}
      aria-pressed={faceDown}
      aria-label={faceDown ? "Tile is face down. Turn it face up" : "Turn the tile over"}
      onClick={() => {
        if (st.current.moved) {
          st.current.moved = false;
          return;
        }
        setAngle((a) => a + 180);
      }}
      onDragStart={(e) => e.preventDefault()}
      onPointerDown={(e) => {
        if (!drag || e.button !== 0) return;
        st.current = { ...st.current, active: true, moved: false, x: e.clientX, start: st.current.angle };
      }}
      onPointerMove={(e) => {
        const s = st.current;
        if (!s.active) return;
        const dx = e.clientX - s.x;
        if (!s.moved && Math.abs(dx) > 6) {
          s.moved = true;
          setDragging(true);
          ref.current?.setPointerCapture(e.pointerId);
        }
        if (s.moved) setAngle(s.start + dx * 0.7);
      }}
      onPointerUp={() => {
        const s = st.current;
        if (!s.active) return;
        s.active = false;
        setDragging(false);
        if (s.moved) setAngle((a) => Math.round(a / 180) * 180);
      }}
      onPointerCancel={() => {
        st.current.active = false;
        setDragging(false);
        setAngle((a) => Math.round(a / 180) * 180);
      }}
    >
      <span className="flip-inner" style={{ transform: `rotateY(${angle}deg)` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="flip-face flip-front" src={src} width={w} height={h} alt={alt} draggable={false} loading={eager ? "eager" : "lazy"} />
        <span className="flip-face flip-back" role="img" aria-label="Tile back: indigo paisley" />
      </span>
    </button>
  );
}
