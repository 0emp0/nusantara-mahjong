export type CartLine = {
  /** stable key: product + options, so identical configurations merge */
  key: string;
  product: string;
  title: string;
  /** short human summary of the chosen options */
  detail?: string;
  /** full option values, sent with the order request */
  options?: Record<string, string>;
  image: string;
  unitPrice: number | null;
  qty: number;
};

export const lineKey = (product: string, options: Record<string, string> = {}) =>
  `${product}:${Object.keys(options)
    .sort()
    .map((k) => `${k}=${options[k]}`)
    .join("&")}`;

export function cartTotals(lines: CartLine[]) {
  const count = lines.reduce((n, l) => n + l.qty, 0);
  const priced = lines.every((l) => l.unitPrice != null);
  const subtotal = priced ? lines.reduce((n, l) => n + (l.unitPrice as number) * l.qty, 0) : null;
  return { count, subtotal, priced };
}

export type OrderRequest = {
  ref: string;
  createdAt: string;
  customer: {
    name: string;
    email: string;
    phone: string;
  };
  shipping: {
    address: string;
    city: string;
    province: string;
    postcode: string;
    country: string;
  };
  notes: string;
  lines: CartLine[];
  subtotal: number | null;
};

export function newOrderRef() {
  const d = new Date();
  const ymd = `${d.getFullYear() % 100}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `NM-${ymd}-${rand}`;
}
