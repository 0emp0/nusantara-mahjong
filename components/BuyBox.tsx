"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { Product } from "@/lib/products";
import { formatPrice, priceLabel } from "@/lib/format";
import { PRICES } from "@/lib/site";
import { SUITS, ALL_TILES } from "@/lib/tiles";
import { useCart } from "./CartProvider";
import { QtyStepper } from "./AddSpareButton";
import { NameFields, NameTile, type InkId, INKS } from "./NameTile";
import { TileImg } from "./TileImg";
import { asset } from "@/lib/asset";

function OrderNote() {
  return <p className="buy-note">You’re sending an order request. We confirm the price, shipping and payment before anything is charged.</p>;
}

/* ---------- the standard set ---------- */
export function SetBuyBox({ product }: { product: Product }) {
  const { add } = useCart();
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const line = () => ({
    product: product.slug,
    title: product.name,
    detail: "Complete set",
    image: asset("/assets/tiles/joker.webp"),
    unitPrice: product.price,
    qty,
  });
  return (
    <div className="buy">
      <div className="buy-row">
        <QtyStepper value={qty} onChange={setQty} />
        <button type="button" className="btn buy-add" onClick={() => add(line())}>
          Add to order
        </button>
      </div>
      <button
        type="button"
        className="btn btn-dark btn-block"
        onClick={() => {
          add(line(), { open: false });
          router.push("/checkout");
        }}
      >
        Order now
      </button>
      <OrderNote />
    </div>
  );
}

/* ---------- custom set / custom tiles ---------- */
const PLACEMENTS = ["As extra tiles", "On the Jokers", "On the flower tiles", "Suggest something"];

export function CustomBuyBox({ product }: { product: Product }) {
  const { add } = useCart();
  const [base, setBase] = useState<"set" | "tiles">("set");
  const [kind, setKind] = useState<"names" | "art">("names");
  const [name, setName] = useState("Wijaya");
  const [sub, setSub] = useState("Imlek 2027");
  const [ink, setInk] = useState<InkId>("merah");
  const [art, setArt] = useState("");
  const [count, setCount] = useState(4);
  const [placement, setPlacement] = useState(PLACEMENTS[0]);
  const [error, setError] = useState("");

  const price = useMemo(() => {
    const per = PRICES["custom-tile"];
    const setPrice = PRICES["nusantara-set"];
    if (per == null || (base === "set" && setPrice == null)) return null;
    return (base === "set" ? (setPrice as number) : 0) + per * count;
  }, [base, count]);

  const submit = () => {
    if (kind === "art" && art.trim().length < 5) {
      setError("Tell us a little about the artwork first.");
      return;
    }
    setError("");
    const inkLabel = INKS.find((i) => i.id === ink)?.label;
    const what = kind === "names" ? `name “${name.trim() || "—"}”${sub.trim() ? ` / “${sub.trim()}”` : ""}, ${inkLabel} ink` : `artwork: ${art.trim()}`;
    add({
      product: product.slug,
      title: base === "set" ? "The Custom Set" : "Custom tiles",
      detail: `${count} custom tile${count === 1 ? "" : "s"} · ${what} · ${placement.toLowerCase()}`,
      options: {
        base: base === "set" ? "Full set + custom tiles" : "Custom tiles only",
        type: kind === "names" ? "Names" : "Artwork",
        ...(kind === "names" ? { name, secondLine: sub, ink: inkLabel ?? ink } : { artwork: art }),
        tiles: String(count),
        placement,
      },
      image: asset(kind === "names" ? "/assets/tile-blank.webp" : "/assets/tiles/orangutan.webp"),
      unitPrice: price,
    });
  };

  return (
    <div className="buy">
      <fieldset className="choice">
        <legend>What are you ordering?</legend>
        <label>
          <input type="radio" name="base" checked={base === "set"} onChange={() => setBase("set")} />
          <span>
            <strong>Full set + custom tiles</strong>
            <small>The Nusantara Set with your tiles added</small>
          </span>
        </label>
        <label>
          <input type="radio" name="base" checked={base === "tiles"} onChange={() => setBase("tiles")} />
          <span>
            <strong>Custom tiles only</strong>
            <small>For a set you already have</small>
          </span>
        </label>
      </fieldset>

      <fieldset className="choice choice-row">
        <legend>What goes on the tiles?</legend>
        <label>
          <input type="radio" name="kind" checked={kind === "names"} onChange={() => setKind("names")} />
          <span>
            <strong>Names or words</strong>
          </span>
        </label>
        <label>
          <input type="radio" name="kind" checked={kind === "art"} onChange={() => setKind("art")} />
          <span>
            <strong>My artwork</strong>
          </span>
        </label>
      </fieldset>

      {kind === "names" ? (
        <div className="buy-name">
          <NameTile name={name} sub={sub} ink={ink} size={150} />
          <div className="buy-name-fields">
            <NameFields name={name} sub={sub} ink={ink} onName={setName} onSub={setSub} onInk={setInk} idPrefix="cfg" />
          </div>
        </div>
      ) : (
        <label className="field">
          <span>Describe your artwork</span>
          <textarea
            rows={4}
            value={art}
            onChange={(e) => setArt(e.target.value)}
            placeholder="A logo, a drawing of our cat, our wedding monogram… You can send the files after we reply."
          />
        </label>
      )}

      <div className="buy-split">
        <div className="field">
          <span id="count-label">Number of custom tiles</span>
          <QtyStepper value={count} onChange={setCount} min={1} max={16} label="Number of custom tiles" />
        </div>
        <label className="field">
          <span>Where should they go?</span>
          <select value={placement} onChange={(e) => setPlacement(e.target.value)}>
            {PLACEMENTS.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="buy-total">
        <span>Estimated</span>
        <strong>{price != null ? formatPrice(price) : priceLabel(null)}</strong>
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <button type="button" className="btn btn-block" onClick={submit}>
        Add to order
      </button>
      <OrderNote />
    </div>
  );
}

/* ---------- spare tiles ---------- */
export function SparePicker({ product, initial }: { product: Product; initial?: string }) {
  const { add, openDrawer } = useCart();
  const [qty, setQty] = useState<Record<string, number>>(initial ? { [initial]: 1 } : {});
  const chosen = Object.entries(qty).filter(([, n]) => n > 0);
  const total = chosen.reduce((n, [, q]) => n + q, 0);
  const unit = product.price;

  const bump = (slug: string, d: number) => setQty((q) => ({ ...q, [slug]: Math.max(0, Math.min(20, (q[slug] ?? 0) + d)) }));

  return (
    <div className="spares">
      {SUITS.map((s) => (
        <section key={s.id} className="spares-group" aria-labelledby={`sp-${s.id}`}>
          <h3 id={`sp-${s.id}`}>
            <span className="han" aria-hidden="true">
              {s.han}
            </span>
            {s.name}
          </h3>
          <div className="spares-grid">
            {s.tiles.map((t) => {
              const n = qty[t.slug] ?? 0;
              return (
                <div key={t.slug} className={`spare ${n ? "is-on" : ""}`}>
                  <button type="button" className="spare-tile" onClick={() => bump(t.slug, 1)} aria-label={`Add one ${t.name}`}>
                    <TileImg tile={t} />
                    {n > 0 && <span className="spare-badge">{n}</span>}
                  </button>
                  <span className="spare-name">{t.name}</span>
                  {n > 0 && (
                    <span className="spare-ctrl">
                      <button type="button" onClick={() => bump(t.slug, -1)} aria-label={`One fewer ${t.name}`}>
                        −
                      </button>
                      <button type="button" onClick={() => bump(t.slug, 1)} aria-label={`One more ${t.name}`}>
                        +
                      </button>
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ))}

      <div className={`spares-bar ${total ? "is-on" : ""}`}>
        <p>
          {total ? (
            <>
              <strong>
                {total} tile{total === 1 ? "" : "s"}
              </strong>{" "}
              selected{unit != null ? ` · ${formatPrice(unit * total)}` : ""}
            </>
          ) : (
            "Tap tiles to choose spares"
          )}
        </p>
        <button
          type="button"
          className="btn"
          disabled={!total}
          onClick={() => {
            chosen.forEach(([slug, n]) => {
              const t = ALL_TILES.find((x) => x.slug === slug)!;
              add(
                {
                  product: product.slug,
                  title: `Spare tile: ${t.name}`,
                  detail: t.note,
                  options: { tile: t.slug },
                  image: t.src,
                  unitPrice: unit,
                  qty: n,
                },
                { open: false }
              );
            });
            setQty({});
            openDrawer();
          }}
        >
          Add to order
        </button>
      </div>
    </div>
  );
}
