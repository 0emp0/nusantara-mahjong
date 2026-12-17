"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { SIZES } from "@/lib/tile-sizes";
import { asset } from "@/lib/asset";

export const INKS = [
  { id: "merah", label: "Merah", color: "#b3322b" },
  { id: "biru", label: "Biru", color: "#22305c" },
  { id: "hijau", label: "Hijau", color: "#3b6b45" },
  { id: "emas", label: "Emas", color: "#a77b37" },
] as const;

export type InkId = (typeof INKS)[number]["id"];

/** A blank tile with a name set on it, auto-fitted to the face. */
export function NameTile({ name, sub, ink, size = 250 }: { name: string; sub: string; ink: InkId; size?: number }) {
  const face = useRef<HTMLDivElement>(null);
  const main = useRef<HTMLSpanElement>(null);
  const [fs, setFs] = useState<number | null>(null);
  const [w, h] = SIZES["tile-blank"];
  const color = INKS.find((i) => i.id === ink)?.color ?? INKS[0].color;
  const text = name.trim() || "Nama";

  useLayoutEffect(() => {
    const fit = () => {
      const f = face.current, m = main.current;
      if (!f || !m) return;
      const max = f.clientWidth * 0.26;
      m.style.fontSize = `${max}px`;
      const ww = m.scrollWidth, avail = f.clientWidth;
      setFs(ww > avail ? Math.max(12, (max * avail) / ww) : max);
    };
    fit();
    const ro = new ResizeObserver(fit);
    if (face.current) ro.observe(face.current);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, [text]);

  return (
    <div className="name-tile" style={{ ["--ink-color" as string]: color, width: `min(${size}px, 100%)`, aspectRatio: `${w} / ${h}` }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={asset("/assets/tile-blank.webp")} width={w} height={h} alt="" loading="lazy" />
      <div className="name-face" ref={face} aria-live="polite">
        <span className="name-orn" aria-hidden="true" />
        <span className="name-main" ref={main} style={fs ? { fontSize: `${fs}px` } : undefined}>
          {text}
        </span>
        {sub.trim() && <span className="name-sub">{sub}</span>}
      </div>
    </div>
  );
}

/** Inputs + preview, used on the home page and the custom page. */
export function NameTileStudio({ compact = false }: { compact?: boolean }) {
  const [name, setName] = useState("Wijaya");
  const [sub, setSub] = useState("Imlek 2027");
  const [ink, setInk] = useState<InkId>("merah");
  return (
    <div className={`name-studio ${compact ? "is-compact" : ""}`}>
      <NameTile name={name} sub={sub} ink={ink} />
      <div className="name-form">
        <p className="mini-title">Try a name tile</p>
        <NameFields name={name} sub={sub} ink={ink} onName={setName} onSub={setSub} onInk={setInk} />
      </div>
    </div>
  );
}

export function NameFields({
  name,
  sub,
  ink,
  onName,
  onSub,
  onInk,
  idPrefix = "nt",
}: {
  name: string;
  sub: string;
  ink: InkId;
  onName: (v: string) => void;
  onSub: (v: string) => void;
  onInk: (v: InkId) => void;
  idPrefix?: string;
}) {
  return (
    <>
      <label className="field">
        <span>Name</span>
        <input type="text" maxLength={18} value={name} onChange={(e) => onName(e.target.value)} autoComplete="off" />
      </label>
      <label className="field">
        <span>Second line</span>
        <input type="text" maxLength={22} value={sub} onChange={(e) => onSub(e.target.value)} autoComplete="off" />
      </label>
      <fieldset className="inks">
        <legend>Ink</legend>
        {INKS.map((k) => (
          <label key={k.id}>
            <input type="radio" name={`${idPrefix}-ink`} value={k.id} checked={ink === k.id} onChange={() => onInk(k.id)} />
            <span style={{ ["--c" as string]: k.color }}>{k.label}</span>
          </label>
        ))}
      </fieldset>
    </>
  );
}
