"use client";

import { useEffect, useRef } from "react";
import { tileByFile } from "@/lib/tiles";

const FAN = [
  { file: "dragon-red", w: 176, x: -262, y: 52, r: -18, z: 0, i: 0 },
  { file: "bamboo-1", w: 152, x: -142, y: 6, r: -9, z: 20, i: 1 },
  { file: "flower-red-3", w: 166, x: 262, y: 52, r: 18, z: 0, i: 4 },
  { file: "dots-1", w: 170, x: 142, y: 6, r: 9, z: 20, i: 3 },
  { file: "joker", w: 240, x: 0, y: -24, r: 0, z: 50, i: 2 },
];

/**
 * The fanned hand of tiles in the hero. The deal-in is pure CSS (it plays even
 * if JS never runs); JS only adds the pointer tilt.
 */
export function HeroFan({ scale = 1 }: { scale?: number }) {
  const stage = useRef<HTMLDivElement>(null);
  const fan = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = stage.current?.closest(".hero") as HTMLElement | null;
    if (!fine || reduce || !el || !fan.current) return;
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    const f = fan.current;
    const tick = () => {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      f.style.setProperty("--rx", `${cy.toFixed(2)}deg`);
      f.style.setProperty("--ry", `${cx.toFixed(2)}deg`);
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.02 ? requestAnimationFrame(tick) : 0;
    };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 14;
      ty = -((e.clientY - r.top) / r.height - 0.5) * 9;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const leave = () => {
      tx = ty = 0;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="hero-stage" ref={stage}>
      <div className="fan" ref={fan} style={{ ["--s" as string]: scale }}>
        {FAN.map((f) => {
          const t = tileByFile(f.file);
          return (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={f.file}
              className="fan-tile"
              src={t.src}
              width={t.w}
              height={t.h}
              alt={`${t.name} tile`}
              draggable={false}
              fetchPriority={f.file === "joker" ? "high" : undefined}
              style={
                {
                  "--w": `${f.w}px`,
                  "--x": `${f.x}px`,
                  "--y": `${f.y}px`,
                  "--r": `${f.r}deg`,
                  "--z": `${f.z}px`,
                  "--i": f.i,
                } as React.CSSProperties
              }
            />
          );
        })}
      </div>
      <div className="fan-shadow" aria-hidden="true" />
    </div>
  );
}
