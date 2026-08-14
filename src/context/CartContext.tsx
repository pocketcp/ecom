import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { CartItem } from "../types";
import { cartKey, computeTotals, resolveProduct } from "../utils/money";

const STORAGE_KEY = "lumen-cart";

type CartContextValue = {
  items: CartItem[];
  addItem: (item: CartItem) => { ok: boolean; reason?: string };
  updateQty: (item: CartItem, quantity: number) => void;
  removeItem: (item: CartItem) => void;
  clear: () => void;
  itemCount: number;
};

const CartContext = createContext<CartContextValue | null>(null);

function load(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(load);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const value = useMemo<CartContextValue>(() => {
    const addItem = (incoming: CartItem) => {
      const product = resolveProduct(incoming.productId);
      if (!product) return { ok: false, reason: "Product not found" };
      if (!product.inStock) return { ok: false, reason: "Out of stock" };

      setItems((prev) => {
        const key = cartKey(incoming);
        const existing = prev.find((i) => cartKey(i) === key);
        const nextQty = (existing?.quantity ?? 0) + incoming.quantity;
        const capped = Math.min(nextQty, product.stockCount);
        if (existing) {
          return prev.map((i) => (cartKey(i) === key ? { ...i, quantity: capped } : i));
        }
        return [...prev, { ...incoming, quantity: capped }];
      });
      return { ok: true };
    };

    const updateQty = (item: CartItem, quantity: number) => {
      const product = resolveProduct(item.productId);
      setItems((prev) => {
        if (quantity <= 0) return prev.filter((i) => cartKey(i) !== cartKey(item));
        const capped = product ? Math.min(quantity, product.stockCount) : quantity;
        return prev.map((i) => (cartKey(i) === cartKey(item) ? { ...i, quantity: capped } : i));
      });
    };

    const removeItem = (item: CartItem) => {
      setItems((prev) => prev.filter((i) => cartKey(i) !== cartKey(item)));
    };

    const { itemCount } = computeTotals(items);

    return {
      items,
      addItem,
      updateQty,
      removeItem,
      clear: () => setItems([]),
      itemCount,
    };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
