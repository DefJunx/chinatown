"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  useCallback,
  ReactNode,
} from "react";
import type { CartItem, MenuItem } from "@/types";
import { getAllItems } from "@/lib/menu-data";
import { LARGE_SCREEN_QUERY, useMediaQuery } from "@/lib/use-media-query";

interface CartContextType {
  items: CartItem[];
  addItem: (item: MenuItem) => void;
  /** Adds several dishes in one update, such as a past order repeated. */
  addItems: (lines: { item: MenuItem; quantity: number }[]) => void;
  removeItem: (itemId: string) => void;
  /**
   * Sets a dish's quantity. Below 1024px, zero keeps the dish in place, out of
   * the order and the total, until the tray closes. From 1024px it drops the dish.
   */
  updateQuantity: (itemId: string, quantity: number) => void;
  /** Takes a sent order out of the cart, keeping dishes added while it was sending. */
  removeSentItems: (sent: Pick<CartItem, "id" | "quantity">[]) => void;
  totalItems: number;
  totalPrice: number;
  isCartOpen: boolean;
  /** Closing the tray drops every dish held at zero. */
  setIsCartOpen: (open: boolean) => void;
  isHydrated: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};

interface CartProviderProps {
  children: ReactNode;
}

/** What the cart keeps for each dish. Names and prices always come from the menu. */
interface CartLine {
  id: string;
  quantity: number;
}

const menuById = new Map(getAllItems().map((item) => [item.id, item]));

/**
 * Reads the saved cart. Reads only the id and quantity of each entry, so the
 * older format, which also stored names and prices, is migrated as it loads.
 * Dishes that left the menu are dropped.
 */
function readSavedCart(raw: string | null): CartLine[] {
  if (!raw) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    console.error("Failed to parse cart from localStorage:", error);
    return [];
  }
  if (!Array.isArray(parsed)) return [];

  const quantities = new Map<string, number>();
  for (const entry of parsed as Partial<Record<keyof CartLine, unknown>>[]) {
    const id = entry?.id;
    const quantity = entry?.quantity;
    if (typeof id !== "string" || !menuById.has(id)) continue;
    if (typeof quantity !== "number" || !Number.isInteger(quantity)) continue;
    if (quantity <= 0) continue;
    quantities.set(id, (quantities.get(id) ?? 0) + quantity);
  }
  return Array.from(quantities, ([id, quantity]) => ({ id, quantity }));
}

export const CartProvider: React.FC<CartProviderProps> = ({ children }) => {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [isCartOpen, setIsCartOpenState] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);
  const large = useMediaQuery(LARGE_SCREEN_QUERY);

  // Load cart from localStorage on mount
  useEffect(() => {
    setLines(readSavedCart(localStorage.getItem("cart")));
    setIsHydrated(true);
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    if (isHydrated) {
      localStorage.setItem(
        "cart",
        JSON.stringify(lines.filter((line) => line.quantity > 0))
      );
    }
  }, [lines, isHydrated]);

  // Widening the window past 1024px drops the dishes the bottom tray held at zero
  useEffect(() => {
    if (large) {
      setLines((current) => current.filter((line) => line.quantity > 0));
    }
  }, [large]);

  const items = useMemo<CartItem[]>(
    () =>
      lines.flatMap((line) => {
        const item = menuById.get(line.id);
        return item ? [{ ...item, quantity: line.quantity }] : [];
      }),
    [lines]
  );

  const addItem = (item: MenuItem) => {
    setLines((current) => {
      const existing = current.find((line) => line.id === item.id);
      if (existing) {
        return current.map((line) =>
          line.id === item.id ? { ...line, quantity: line.quantity + 1 } : line
        );
      }
      return [...current, { id: item.id, quantity: 1 }];
    });
  };

  const addItems: CartContextType["addItems"] = (requested) => {
    const valid = requested.filter((line) => line.quantity > 0);
    if (valid.length === 0) return;
    setLines((current) => {
      const next = [...current];
      for (const { item, quantity } of valid) {
        const index = next.findIndex((line) => line.id === item.id);
        if (index >= 0) {
          next[index] = {
            ...next[index],
            quantity: next[index].quantity + quantity,
          };
        } else {
          next.push({ id: item.id, quantity });
        }
      }
      return next;
    });
  };

  const removeItem = (itemId: string) => {
    setLines((current) => current.filter((line) => line.id !== itemId));
  };

  const updateQuantity = (itemId: string, quantity: number) => {
    const next = Math.max(0, quantity);
    setLines((current) =>
      current
        .map((line) =>
          line.id === itemId ? { ...line, quantity: next } : line
        )
        // The order column has no closing step: there a dish at zero leaves at once
        .filter((line) => !large || line.quantity > 0)
    );
  };

  // Closing the tray drops the dishes held at zero, so they are never saved or ordered
  const setIsCartOpen = useCallback((open: boolean) => {
    setIsCartOpenState(open);
    if (!open) {
      setLines((current) => current.filter((line) => line.quantity > 0));
    }
  }, []);

  const removeSentItems: CartContextType["removeSentItems"] = (sent) => {
    setLines((current) =>
      current
        .map((line) => ({
          ...line,
          quantity:
            line.quantity - (sent.find((s) => s.id === line.id)?.quantity ?? 0),
        }))
        .filter((line) => line.quantity > 0)
    );
  };

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const value: CartContextType = {
    items,
    addItem,
    addItems,
    removeItem,
    updateQuantity,
    removeSentItems,
    totalItems,
    totalPrice,
    isCartOpen,
    setIsCartOpen,
    isHydrated,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
