"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { ALL_TILES, SUIT_BY_ID } from "@/lib/tiles";
import { FlipTile } from "./FlipTile";

type Ctx = { open: (slug: string) => void };
const LightboxCtx = createContext<Ctx>({ open: () => {} });
export const useLightbox = () => useContext(LightboxCtx);

export function LightboxProvider({ children }: { children: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const [index, setIndex] = useState<number | null>(null);
  const touchX = useRef<number | null>(null);

  const open = useCallback((slug: string) => {
    const i = ALL_TILES.findIndex((t) => t.slug === slug);
    if (i < 0) return;
    returnTo.current = document.activeElement as HTMLElement;
    setIndex(i);
  }, []);

  useEffect(() => {
    if (index !== null && dialog.current && !dialog.current.open) {
      dialog.current.showModal();
      // land focus on the content, not the close button (no stray focus ring on open)
      dialog.current.querySelector<HTMLElement>(".lb-body")?.focus();
    }
  }, [index]);

  const step = (d: number) => setIndex((i) => (i === null ? i : (i + d + ALL_TILES.length) % ALL_TILES.length));
  const close = () => dialog.current?.close();

  const tile = index !== null ? ALL_TILES[index] : null;
  const suit = tile ? SUIT_BY_ID[tile.suitId] : null;

  return (
    <LightboxCtx.Provider value={{ open }}>
      {children}
      <dialog
        ref={dialog}
        className="lightbox"
        aria-labelledby="lb-name"
        onClose={() => {
          setIndex(null);
          returnTo.current?.focus({ preventScroll: true });
        }}
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") {
            e.preventDefault();
            step(1);
          }
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            step(-1);
          }
        }}
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
          touchX.current = null;
        }}
      >
        {tile && suit && (
          <>
            <button className="lb-close" type="button" onClick={close} aria-label="Close">
              ×
            </button>
            <button className="lb-nav lb-prev" type="button" onClick={() => step(-1)} aria-label="Previous tile">
              ‹
            </button>
            <div className="lb-body" tabIndex={-1} autoFocus>
              <FlipTile
                key={tile.slug}
                src={tile.src}
                w={tile.w}
                h={tile.h}
                alt={`${tile.name} tile, face up`}
                className="lb-flip"
                style={{ ["--nh" as string]: `${tile.h}px` }}
                eager
              />
              <div className="lb-text">
                <p className="lb-suit">
                  <span className="han" aria-hidden="true">
                    {suit.han}
                  </span>
                  {suit.name} · in place of {suit.classic}
                </p>
                <h2 id="lb-name">{tile.name}</h2>
                <p className="lb-note">{tile.note}</p>
                <div className="lb-actions">
                  <Link href={`/tiles/${tile.slug}`} className="btn btn-ghost-light" onClick={close}>
                    Tile page <span aria-hidden="true">→</span>
                  </Link>
                  <Link href="/shop/nusantara-set" className="btn btn-small btn-outline-light" onClick={close}>
                    Shop the set
                  </Link>
                </div>
                <p className="lb-count">
                  Tile {index! + 1} of {ALL_TILES.length}. Tap the tile to see its back.
                </p>
              </div>
            </div>
            <button className="lb-nav lb-next" type="button" onClick={() => step(1)} aria-label="Next tile">
              ›
            </button>
          </>
        )}
      </dialog>
    </LightboxCtx.Provider>
  );
}

/** A tile that opens the lightbox. */
export function TileButton({
  slug,
  className = "tile-btn",
  children,
  label,
  style,
}: {
  slug: string;
  className?: string;
  children: React.ReactNode;
  label: string;
  style?: React.CSSProperties;
}) {
  const { open } = useLightbox();
  return (
    <button type="button" className={className} style={style} aria-label={`Look closer: ${label}`} onClick={() => open(slug)}>
      {children}
    </button>
  );
}
