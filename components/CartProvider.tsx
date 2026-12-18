"use client";

import { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore } from "react";
import { type CartLine, cartTotals, lineKey } from "@/lib/cart";
import { PRODUCTS } from "@/lib/products";

const STORAGE_KEY = "nm-cart-v1";
const EMPTY: CartLine[] = [];
/* a cart saved before a product was retired (spare tiles) drops those lines */
const SOLD = new Set(PRODUCTS.map((p) => p.slug));

/* A tiny external store over localStorage, read with useSyncExternalStore so the
   server render (empty cart) and the client agree, and other tabs stay in sync. */
let cache: CartLine[] | null = null;
const listeners = new Set<() => void>();

function read(): CartLine[] {
  if (cache) return cache;
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    cache = Array.isArray(saved) ? (saved as CartLine[]).filter((l) => SOLD.has(l?.product)) : [];
  } catch {
    cache = [];
  }
  return cache as CartLine[];
}

function write(next: CartLine[]) {
  cache = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {}
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== STORAGE_KEY) return;
    cache = null;
    l();
  };
  addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    removeEventListener("storage", onStorage);
  };
}

const noop = () => () => {};

type AddInput = Omit<CartLine, "key" | "qty"> & { qty?: number };

type CartCtx = {
  lines: CartLine[];
  /** false during the server render and first hydration pass */
  ready: boolean;
  count: number;
  subtotal: number | null;
  add: (line: AddInput, opts?: { open?: boolean }) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  lastAdded: CartLine | null;
};

const Ctx = createContext<CartCtx | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const lines = useSyncExternalStore(subscribe, read, () => EMPTY);
  const ready = useSyncExternalStore(noop, () => true, () => false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [lastAdded, setLastAdded] = useState<CartLine | null>(null);

  const add = useCallback<CartCtx["add"]>((input, opts = {}) => {
    const key = lineKey(input.product, input.options);
    const qty = Math.max(1, input.qty ?? 1);
    const prev = read();
    const existing = prev.find((l) => l.key === key);
    write(
      existing
        ? prev.map((l) => (l.key === key ? { ...l, qty: Math.min(l.qty + qty, 99) } : l))
        : [...prev, { ...input, key, qty }]
    );
    setLastAdded({ ...input, key, qty });
    if (opts.open !== false) setDrawerOpen(true);
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    const prev = read();
    write(qty <= 0 ? prev.filter((l) => l.key !== key) : prev.map((l) => (l.key === key ? { ...l, qty: Math.min(qty, 99) } : l)));
  }, []);

  const remove = useCallback((key: string) => write(read().filter((l) => l.key !== key)), []);
  const clear = useCallback(() => write([]), []);

  const value = useMemo<CartCtx>(() => {
    const { count, subtotal } = cartTotals(lines);
    return {
      lines,
      ready,
      count,
      subtotal,
      add,
      setQty,
      remove,
      clear,
      drawerOpen,
      openDrawer: () => setDrawerOpen(true),
      closeDrawer: () => setDrawerOpen(false),
      lastAdded,
    };
  }, [lines, ready, add, setQty, remove, clear, drawerOpen, lastAdded]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be used inside <CartProvider>");
  return c;
}
