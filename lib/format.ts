import { SITE } from "./site";

const fmt = new Intl.NumberFormat(SITE.locale, {
  style: "currency",
  currency: SITE.currency,
  maximumFractionDigits: 0,
});

export const formatPrice = (n: number) => fmt.format(n);

/** "Rp 1.890.000", "From Rp …", or "Price on request" when no price is set. */
export function priceLabel(price: number | null, opts: { from?: boolean; unit?: string } = {}) {
  if (price == null) return "Price on request";
  return `${opts.from ? "From " : ""}${formatPrice(price)}${opts.unit ? ` ${opts.unit}` : ""}`;
}
