"use client";

import { PRICES } from "@/lib/site";
import { tileBySlug } from "@/lib/tiles";
import { useCart } from "./CartProvider";

/** Adds one spare of a given tile to the cart. */
export function AddSpareButton({ slug, compact = false, qty = 1 }: { slug: string; compact?: boolean; qty?: number }) {
  const { add } = useCart();
  const tile = tileBySlug(slug);
  if (!tile) return null;
  return (
    <button
      type="button"
      className={compact ? "btn btn-small btn-outline-light" : "btn btn-outline"}
      onClick={() =>
        add({
          product: "spare-tiles",
          title: `Spare tile: ${tile.name}`,
          detail: tile.note,
          options: { tile: tile.slug },
          image: tile.src,
          unitPrice: PRICES["spare-tile"],
          qty,
        })
      }
    >
      {compact ? "Add a spare" : "Add a spare of this tile"}
    </button>
  );
}

export function QtyStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  label = "Quantity",
  size = "md",
}: {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  label?: string;
  size?: "sm" | "md";
}) {
  return (
    <div className={`qty qty-${size}`} role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(Math.max(min, value - 1))} aria-label="Decrease" disabled={value <= min}>
        −
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={value}
        aria-label={label}
        onChange={(e) => {
          const n = parseInt(e.target.value, 10);
          if (!Number.isNaN(n)) onChange(Math.min(max, Math.max(min, n)));
        }}
      />
      <button type="button" onClick={() => onChange(Math.min(max, value + 1))} aria-label="Increase" disabled={value >= max}>
        +
      </button>
    </div>
  );
}
