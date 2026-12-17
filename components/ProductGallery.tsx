"use client";

import { useState } from "react";

/** Main stage + thumbnails. Slides are server-rendered scenes passed in. */
export function ProductGallery({ slides }: { slides: { id: string; label: string; node: React.ReactNode; thumb: React.ReactNode }[] }) {
  const [i, setI] = useState(0);
  return (
    <div className="gallery">
      <div className="gallery-stage" aria-live="polite">
        {slides.map((s, k) => (
          <div key={s.id} className={`gallery-slide ${k === i ? "is-active" : ""}`} aria-hidden={k !== i}>
            {s.node}
          </div>
        ))}
        <p className="gallery-caption">{slides[i].label}</p>
        {slides.length > 1 && (
          <>
            <button type="button" className="gallery-nav gallery-prev" aria-label="Previous image" onClick={() => setI((i - 1 + slides.length) % slides.length)}>
              ‹
            </button>
            <button type="button" className="gallery-nav gallery-next" aria-label="Next image" onClick={() => setI((i + 1) % slides.length)}>
              ›
            </button>
          </>
        )}
      </div>
      {slides.length > 1 && (
        <div className="gallery-thumbs" role="tablist" aria-label="Product images">
          {slides.map((s, k) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={k === i}
              aria-label={s.label}
              className="gallery-thumb"
              onClick={() => setI(k)}
            >
              {s.thumb}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
