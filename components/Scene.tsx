import type { SceneId } from "@/lib/products";
import { tileByFile } from "@/lib/tiles";
import { SIZES } from "@/lib/tile-sizes";
import { asset } from "@/lib/asset";

/**
 * Product imagery composed from the real tile artwork (there are no product
 * photos yet). Positions are percentages of a square stage and tile widths are
 * in container units, so a scene looks the same as a hero image or a thumbnail.
 */

type Item = { file: string; x: number; y: number; w: number; r?: number; z?: number };
type SceneDef = {
  label: string;
  bg: "felt" | "paper";
  items: Item[];
  back?: { x: number; y: number; w: number; r?: number };
  name?: { x: number; y: number; w: number; r?: number; text: string; sub: string };
};

const row = (files: string[], y: number, w: number, step: number, r = 0): Item[] =>
  files.map((file, k) => ({ file, x: 50 + (k - (files.length - 1) / 2) * step, y, w, r }));

export const SCENES: Record<SceneId, SceneDef> = {
  fan: {
    label: "The set, fanned",
    bg: "felt",
    items: [
      { file: "dragon-red", x: 24, y: 56, w: 23, r: -16 },
      { file: "bamboo-1", x: 37, y: 50, w: 20, r: -8, z: 1 },
      { file: "flower-red-3", x: 76, y: 56, w: 21, r: 16 },
      { file: "dots-1", x: 63, y: 50, w: 22, r: 8, z: 1 },
      { file: "joker", x: 50, y: 46, w: 31, z: 2 },
    ],
  },
  wall: {
    label: "Three suits, 1 to 6",
    bg: "felt",
    items: [
      ...row(["bamboo-1", "bamboo-2", "bamboo-3", "bamboo-4", "bamboo-5", "bamboo-6"], 22, 12.5, 14.2),
      ...row(["char-1", "char-2", "char-3", "char-4", "char-5", "char-6"], 50, 12.5, 14.2),
      ...row(["dots-1", "dots-2", "dots-3", "dots-4", "dots-5", "dots-6"], 78, 14.2, 14.8),
    ],
  },
  komodo: {
    label: "The three Komodo dragons",
    bg: "paper",
    items: [
      { file: "dragon-red", x: 22, y: 52, w: 26, r: -4 },
      { file: "dragon-white", x: 50, y: 48, w: 26, z: 1 },
      { file: "dragon-green", x: 78, y: 52, w: 26, r: 4 },
    ],
  },
  flowers: {
    label: "Eight flower tiles",
    bg: "paper",
    items: [
      ...row(["flower-red-1", "flower-red-2", "flower-red-3", "flower-red-4"], 30, 20, 22),
      ...row(["flower-blue-1", "flower-blue-2", "flower-blue-3", "flower-blue-4"], 70, 20, 22),
    ],
  },
  back: {
    label: "Face and back",
    bg: "felt",
    back: { x: 38, y: 52, w: 37, r: -9 },
    items: [{ file: "dragon-green", x: 63, y: 48, w: 34, r: 7, z: 2 }],
  },
  winds: {
    label: "The four winds",
    bg: "paper",
    items: [
      { file: "wind-e", x: 31, y: 31, w: 27, r: -3 },
      { file: "wind-s", x: 69, y: 31, w: 27, r: 2 },
      { file: "wind-w", x: 31, y: 70, w: 27, r: 2 },
      { file: "wind-n", x: 69, y: 70, w: 27, r: -2 },
    ],
  },
  fruit: {
    label: "The fruit (season) tiles",
    bg: "felt",
    items: [
      { file: "season-1", x: 19, y: 55, w: 19, r: -11 },
      { file: "season-2", x: 39.5, y: 47, w: 19, r: -3, z: 1 },
      { file: "season-3", x: 60.5, y: 47, w: 19, r: 3, z: 1 },
      { file: "season-4", x: 81, y: 55, w: 19, r: 11 },
    ],
  },
  custom: {
    label: "Your artwork, set on a tile",
    bg: "paper",
    items: [
      { file: "orangutan-flat", x: 35, y: 50, w: 36, r: -7 },
      { file: "orangutan", x: 64, y: 52, w: 38, r: 5, z: 1 },
    ],
  },
  name: {
    label: "A name tile",
    bg: "felt",
    name: { x: 37, y: 51, w: 34, r: -6, text: "Wijaya", sub: "Imlek 2027" },
    items: [{ file: "joker", x: 65, y: 49, w: 32, r: 6, z: 2 }],
  },
  spares: {
    label: "Any tile, as a spare",
    bg: "felt",
    items: [
      { file: "bamboo-5", x: 21, y: 30, w: 18, r: -12 },
      { file: "char-3", x: 47, y: 27, w: 18, r: 6 },
      { file: "dragon-green", x: 76, y: 31, w: 20, r: 13 },
      { file: "season-2", x: 25, y: 71, w: 17, r: 8 },
      { file: "joker", x: 52, y: 69, w: 22, r: -4, z: 1 },
      { file: "dots-9", x: 80, y: 72, w: 19, r: -10 },
    ],
  },
  aksara: {
    label: "Aksara Jawa 1 to 9",
    bg: "paper",
    items: [
      ...row(["char-1", "char-2", "char-3"], 21, 17, 22),
      ...row(["char-4", "char-5", "char-6"], 50, 17, 22),
      ...row(["char-7", "char-8", "char-9"], 79, 17, 22),
    ],
  },
};

export function Scene({ id, eager = false, className = "" }: { id: SceneId; eager?: boolean; className?: string }) {
  const s = SCENES[id];
  return (
    <div className={`scene scene-${s.bg} ${className}`} role="img" aria-label={s.label}>
      {s.back && (
        <span
          className="scene-item scene-back"
          style={{ left: `${s.back.x}%`, top: `${s.back.y}%`, ["--w" as string]: s.back.w, ["--r" as string]: `${s.back.r ?? 0}deg` }}
        />
      )}
      {s.name && (
        <span
          className="scene-item scene-name"
          style={{ left: `${s.name.x}%`, top: `${s.name.y}%`, ["--w" as string]: s.name.w, ["--r" as string]: `${s.name.r ?? 0}deg` }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset("/assets/tile-blank.webp")} width={SIZES["tile-blank"][0]} height={SIZES["tile-blank"][1]} alt="" loading={eager ? "eager" : "lazy"} />
          <span className="scene-name-face">
            <span className="name-orn" />
            <span className="scene-name-main">{s.name.text}</span>
            <span className="scene-name-sub">{s.name.sub}</span>
          </span>
        </span>
      )}
      {s.items.map((it) => {
        const t = tileByFileSafe(it.file);
        return (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={it.file + it.x}
            className="scene-item"
            src={t.src}
            width={t.w}
            height={t.h}
            alt=""
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            draggable={false}
            style={{
              left: `${it.x}%`,
              top: `${it.y}%`,
              zIndex: it.z ?? 0,
              ["--w" as string]: it.w,
              ["--r" as string]: `${it.r ?? 0}deg`,
            }}
          />
        );
      })}
    </div>
  );
}

// orangutan art isn't one of the 47 set tiles, so look it up separately
function tileByFileSafe(file: string) {
  if (file.startsWith("orangutan")) {
    const [w, h] = SIZES[file];
    return { src: asset(`/assets/tiles/${file}.webp`), w, h };
  }
  return tileByFile(file);
}
