"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { Product } from "@/lib/types";

export type CartLine = {
  productId: number;
  slug: string;
  name: string;
  emoji: string;
  image: string | null;
  sizeIndex: number;
  sizeLabel: string;
  unitPrice: number;
  quantity: number;
};

type CartContextValue = {
  lines: CartLine[];
  count: number;
  total: number;
  drawerOpen: boolean;
  toast: string;
  add: (product: Product, sizeIndex?: number, quantity?: number) => void;
  remove: (key: string) => void;
  openDrawer: () => void;
  closeDrawer: () => void;
  showToast: (text: string) => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "bharanii-cart";

const keyOf = (productId: number, sizeIndex: number) =>
  `${productId}_${sizeIndex}`;

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toast, setToast] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const saved = raw ? JSON.parse(raw) : [];
      if (Array.isArray(saved)) setLines(saved);
    } catch {
      // ignore broken storage
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines, ready]);

  const showToast = useCallback((text: string) => {
    setToast(text);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(""), 1800);
  }, []);

  const add = useCallback(
    (product: Product, sizeIndex = 0, quantity = 1) => {
      const size = product.sizes[sizeIndex] ?? product.sizes[0];
      if (!size) return;
      const index = product.sizes.indexOf(size);
      const unitPrice = Math.round(product.price * size.multiplier);
      setLines((current) => {
        const key = keyOf(product.id, index);
        const existing = current.find(
          (l) => keyOf(l.productId, l.sizeIndex) === key
        );
        if (existing) {
          return current.map((l) =>
            keyOf(l.productId, l.sizeIndex) === key
              ? { ...l, quantity: l.quantity + quantity }
              : l
          );
        }
        return [
          ...current,
          {
            productId: product.id,
            slug: product.slug,
            name: product.name,
            emoji: product.emoji,
            image: product.image,
            sizeIndex: index,
            sizeLabel: size.label,
            unitPrice,
            quantity,
          },
        ];
      });
      showToast(`${product.name} added ✓`);
    },
    [showToast]
  );

  const remove = useCallback((key: string) => {
    setLines((current) =>
      current.filter((l) => keyOf(l.productId, l.sizeIndex) !== key)
    );
  }, []);

  const count = useMemo(
    () => lines.reduce((sum, l) => sum + l.quantity, 0),
    [lines]
  );
  const total = useMemo(
    () => lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0),
    [lines]
  );

  const value: CartContextValue = {
    lines,
    count,
    total,
    drawerOpen,
    toast,
    add,
    remove,
    openDrawer: () => setDrawerOpen(true),
    closeDrawer: () => setDrawerOpen(false),
    showToast,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}

export const lineKey = keyOf;
