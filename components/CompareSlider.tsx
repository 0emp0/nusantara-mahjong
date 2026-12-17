"use client";

import { useState } from "react";
import { SIZES } from "@/lib/tile-sizes";
import { asset } from "@/lib/asset";

/** Drag to compare a flat piece of artwork with the same art finished as a tile. */
export function CompareSlider() {
  const [pos, setPos] = useState(50);
  const [w, h] = SIZES["orangutan"];
  return (
    <figure className="compare-fig">
      <div className="compare" style={{ ["--pos" as string]: `${pos}%`, aspectRatio: `${w} / ${h}` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="compare-art" src={asset("/assets/tiles/orangutan-flat.webp")} width={w} height={h} alt="Orangutan artwork on a plain white card" loading="lazy" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="compare-tile" src={asset("/assets/tiles/orangutan.webp")} width={w} height={h} alt="The same orangutan finished as a tile" loading="lazy" />
        <input
          className="compare-range"
          type="range"
          min={0}
          max={100}
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          aria-label="Compare the artwork with the finished tile"
        />
        <span className="compare-handle" aria-hidden="true" />
      </div>
      <figcaption>
        <span>Your artwork</span>
        <span className="cap-r">On the tile</span>
      </figcaption>
    </figure>
  );
}

