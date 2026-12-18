"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { Product } from "@/lib/products";
import { formatPrice, priceLabel } from "@/lib/format";
import { PRICES } from "@/lib/site";
import { useCart } from "./CartProvider";
import { NameFields, NameTile, type InkId, INKS } from "./NameTile";
import { QtyStepper } from "./QtyStepper";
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
