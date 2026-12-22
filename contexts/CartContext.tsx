"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import type { CartItem, MenuItem } from "@/types";

interface CartContextType {
  items: CartItem[];
  addItem: (item: MenuItem) => void;
  /** Adds several dishes in one update, such as a past order repeated. */
  addItems: (lines: { item: MenuItem; quantity: number }[]) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  /** Takes a sent order out of the cart, keeping dishes added while it was sending. */
  removeSentItems: (sent: Pick<CartItem, "id" | "quantity">[]) => void;
  totalItems: number;
  totalPrice: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isHydrated: boolean;
  lastItemAdded: number; // timestamp of last item added for animation trigger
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

export const CartProvider: React.FC<CartProviderProps> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);
  const [lastItemAdded, setLastItemAdded] = useState(0);

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem("cart");
    if (savedCart) {
      try {
        setItems(JSON.parse(savedCart));
      } catch (error) {
        console.error("Failed to parse cart from localStorage:", error);
      }
    }
    setIsHydrated(true);
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    if (isHydrated) {
      localStorage.setItem("cart", JSON.stringify(items));
    }
  }, [items, isHydrated]);

  const addItem = (item: MenuItem) => {
    setItems((currentItems: CartItem[]) => {
      const existingItem = currentItems.find((i: CartItem) => i.id === item.id);
      if (existingItem) {
        return currentItems.map((i: CartItem) =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...currentItems, { ...item, quantity: 1 }];
    });
    setLastItemAdded(Date.now());
  };

  const addItems: CartContextType["addItems"] = (lines) => {
    const valid = lines.filter((line) => line.quantity > 0);
    if (valid.length === 0) return;
    setItems((currentItems: CartItem[]) => {
      const next = [...currentItems];
      for (const { item, quantity } of valid) {
        const index = next.findIndex((i) => i.id === item.id);
        if (index >= 0) {
          next[index] = {
            ...next[index],
            quantity: next[index].quantity + quantity,
          };
        } else {
          next.push({ ...item, quantity });
        }
      }
      return next;
    });
    setLastItemAdded(Date.now());
  };

  const removeItem = (itemId: string) => {
    setItems((currentItems: CartItem[]) =>
      currentItems.filter((i: CartItem) => i.id !== itemId)
    );
  };

  const updateQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(itemId);
      return;
    }
    setItems((currentItems: CartItem[]) =>
      currentItems.map((i: CartItem) =>
        i.id === itemId ? { ...i, quantity } : i
      )
    );
  };

  const removeSentItems: CartContextType["removeSentItems"] = (sent) => {
    setItems((currentItems: CartItem[]) =>
      currentItems
        .map((i: CartItem) => ({
          ...i,
          quantity:
            i.quantity - (sent.find((s) => s.id === i.id)?.quantity ?? 0),
        }))
        .filter((i: CartItem) => i.quantity > 0)
    );
  };

  const totalItems = items.reduce(
    (sum: number, item: CartItem) => sum + item.quantity,
    0
  );
  const totalPrice = items.reduce(
    (sum: number, item: CartItem) => sum + item.price * item.quantity,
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
    lastItemAdded,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
