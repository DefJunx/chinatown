"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Minus, Plus } from "lucide-react";
import type { CartItem } from "@/types";
import { formatPrice } from "@/lib/format-price";

interface TrayDishesProps {
  /** Every dish on the tray in its place, including those held at zero */
  items: CartItem[];
  onQuantityChange: (itemId: string, quantity: number) => void;
  /** While an order is sending: the steppers ignore presses */
  sending: boolean;
  /** The dish whose stepper had focus left the list: focus needs a new place */
  onRowGone: () => void;
}

/** After a dish leaves the list, the rows below move up: a minus press this soon was meant for the one that left */
const ROW_SHIFT_MS = 350;

const controlFocus =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon-red";

/**
 * The dish list of an open tray: photo, name, line total and a stepper.
 * In the bottom tray a dish taken to zero stays where it is, dimmed, with a + to restore it.
 * In the order column it leaves the list.
 */
export const TrayDishes: React.FC<TrayDishesProps> = ({
  items,
  onQuantityChange,
  sending,
  onRowGone,
}) => {
  const listRef = useRef<HTMLUListElement>(null);
  // Dish whose "+" takes focus once its minus has unmounted at zero
  const focusIdRef = useRef<string | null>(null);
  const rowGoneAtRef = useRef(0);
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    const id = focusIdRef.current;
    if (!id) return;
    focusIdRef.current = null;
    for (const button of listRef.current?.querySelectorAll<HTMLElement>(
      "[data-tray-plus]"
    ) ?? []) {
      if (button.dataset.trayPlus === id) {
        button.focus({ preventScroll: true });
        return;
      }
    }
    rowGoneAtRef.current = Date.now();
    onRowGone();
  }, [items, onRowGone]);

  const change = (item: CartItem, quantity: number) => {
    if (sending) return;
    if (
      quantity < item.quantity &&
      Date.now() < rowGoneAtRef.current + ROW_SHIFT_MS
    )
      return;
    if (quantity <= 0) focusIdRef.current = item.id;
    onQuantityChange(item.id, quantity);
    setAnnouncement(
      quantity > 0
        ? `${item.name}: ${quantity}`
        : `${item.name} tolto dall'ordine`
    );
  };

  return (
    <>
      <ul ref={listRef} className="divide-y divide-border">
        {items.map((item) => {
          const held = item.quantity === 0;
          return (
            <li
              key={item.id}
              data-tray-dish={item.id}
              className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3"
            >
              <span
                className={`relative size-11 shrink-0 overflow-hidden rounded-xl bg-surface ${
                  held ? "opacity-40" : ""
                }`}
              >
                <Image
                  src={item.image}
                  alt=""
                  fill
                  sizes="44px"
                  className="object-cover"
                />
              </span>
              {/* Below about 88px of name the stepper wraps under it: at 320px the name keeps 88px and the stepper stays beside it */}
              <div className="min-w-[88px] flex-1">
                <h3
                  className={`hyphens-auto break-words text-base font-semibold leading-5 ${
                    held ? "text-ink-muted" : "text-ink"
                  }`}
                >
                  {item.name}
                </h3>
                <p
                  className={`text-[15px] font-bold leading-5 ${
                    held ? "text-ink-muted" : "text-gold"
                  }`}
                >
                  {formatPrice(item.price * item.quantity)}
                </p>
              </div>
              <div
                role="group"
                aria-label={`Quantità di ${item.name}`}
                className="ml-auto flex h-11 shrink-0 items-center rounded-full border border-border bg-surface"
              >
                {/* At zero the minus stays as an invisible placeholder, so the row keeps its width and height */}
                <button
                  type="button"
                  tabIndex={held ? -1 : undefined}
                  aria-hidden={held || undefined}
                  aria-disabled={sending || undefined}
                  onClick={
                    held ? undefined : () => change(item, item.quantity - 1)
                  }
                  aria-label={`Diminuisci ${item.name}`}
                  className={`flex h-11 w-11 items-center justify-center rounded-full text-neon-red aria-disabled:opacity-50 ${held ? "invisible" : ""} ${controlFocus}`}
                >
                  <Minus size={18} aria-hidden="true" />
                </button>
                <span
                  className={`min-w-7 text-center text-base font-semibold tabular-nums ${
                    held ? "text-ink-muted" : "text-ink"
                  }`}
                >
                  {item.quantity}
                </span>
                <button
                  type="button"
                  data-tray-plus={item.id}
                  aria-disabled={sending || undefined}
                  onClick={() => change(item, item.quantity + 1)}
                  aria-label={`Aumenta ${item.name}`}
                  className={`flex h-11 w-11 items-center justify-center rounded-full text-neon-red aria-disabled:opacity-50 ${controlFocus}`}
                >
                  <Plus size={18} aria-hidden="true" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <p role="status" aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </>
  );
};
