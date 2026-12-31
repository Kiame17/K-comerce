"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, startTransition, type ReactNode } from "react";

export type CartProduct = {
  id: string;
  slug: string;
  name: string;
  priceAoa: number;
  stock: number;
  visual: string;
};

export type CartItem = CartProduct & { quantity: number };

type CartContextValue = {
  items: CartItem[];
  hydrated: boolean;
  itemCount: number;
  subtotalAoa: number;
  addItem: (product: CartProduct) => void;
  setQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
};

const STORAGE_KEY = "k-commerce-cart-v1";
const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          startTransition(() => setItems(parsed.filter((item): item is CartItem =>
            item && typeof item.id === "string" && typeof item.slug === "string" &&
            typeof item.name === "string" && Number.isSafeInteger(item.priceAoa) &&
            Number.isSafeInteger(item.stock) && Number.isSafeInteger(item.quantity) &&
            item.quantity > 0 && item.quantity <= item.stock && typeof item.visual === "string"
          )));
        }
      }
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (hydrated) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [hydrated, items]);

  const addItem = useCallback((product: CartProduct) => {
    if (product.stock < 1) return;
    setItems((current) => {
      const existing = current.find((item) => item.id === product.id);
      if (existing) return current.map((item) => item.id === product.id ? { ...item, quantity: Math.min(item.quantity + 1, product.stock) } : item);
      return [...current, { ...product, quantity: 1 }];
    });
  }, []);

  const setQuantity = useCallback((id: string, quantity: number) => {
    setItems((current) => current.flatMap((item) => item.id !== id ? [item] : quantity <= 0 ? [] : [{ ...item, quantity: Math.min(Math.floor(quantity), item.stock) }]));
  }, []);

  const removeItem = useCallback((id: string) => setItems((current) => current.filter((item) => item.id !== id)), []);
  const clearCart = useCallback(() => setItems([]), []);

  const value = useMemo(() => ({
    items, hydrated,
    itemCount: items.reduce((total, item) => total + item.quantity, 0),
    subtotalAoa: items.reduce((total, item) => total + item.priceAoa * item.quantity, 0),
    addItem, setQuantity, removeItem, clearCart,
  }), [items, hydrated, addItem, setQuantity, removeItem, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider.");
  return context;
}
