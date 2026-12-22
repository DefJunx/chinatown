"use client";

import Image from "next/image";
import React, { useRef, useState } from "react";
import type { MenuItem } from "@/types";
import { useCart } from "@/contexts/CartContext";
import { Minus, Plus } from "lucide-react";

interface DishCardProps {
  item: MenuItem;
}

// First glyph of the category name as a decorative brush watermark
const categoryGlyph: Record<string, string> = {
  Antipasti: "前",
  "Primi Piatti": "面",
  "Secondi Piatti": "肉",
  Zuppe: "汤",
  Contorni: "菜",
  Bevande: "茶",
  Dolci: "甜",
};

const controlBase =
  "flex h-11 shrink-0 items-center justify-center rounded-md border border-neon-red/50 bg-transparent text-sm font-semibold uppercase tracking-wide text-neon-red transition-all duration-300 hover:bg-neon-red hover:text-bg hover:shadow-neon-red active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon-red";

export const DishCard: React.FC<DishCardProps> = ({ item }) => {
  const { items, addItem, updateQuantity, isHydrated } = useCart();
  const addButtonRef = useRef<HTMLButtonElement>(null);
  // Last user add or remove. The tick keys the count bounce and the "+1" / "−1"
  // flash so they only play for interactions, not for the cart loaded on page load.
  const [change, setChange] = useState({ tick: 0, added: true });
  const [announcement, setAnnouncement] = useState("");

  const quantity = isHydrated
    ? (items.find((i) => i.id === item.id)?.quantity ?? 0)
    : 0;
  const inCart = quantity > 0;

  const handleAdd = () => {
    addItem(item);
    setChange(({ tick }) => ({ tick: tick + 1, added: true }));
    setAnnouncement(`${item.name}: ${quantity + 1} nel carrello`);
  };

  const handleRemove = () => {
    const next = quantity - 1;
    // The minus button unmounts at zero: move focus to the add button first.
    if (next <= 0) addButtonRef.current?.focus();
    updateQuantity(item.id, next);
    setChange(({ tick }) => ({ tick: tick + 1, added: false }));
    setAnnouncement(
      next > 0
        ? `${item.name}: ${next} nel carrello`
        : `${item.name} rimosso dal carrello`
    );
  };

  const glyph = categoryGlyph[item.category] ?? "菜";

  return (
    <div
      data-dish-card
      className="group relative flex overflow-clip rounded-xl border border-border bg-surface transition-all duration-300 hover:-translate-y-0.5 hover:border-neon-red/50 hover:shadow-neon-red motion-safe:animate-fade-in-up sm:block"
    >
      {/* Neon top accent */}
      <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-neon-red to-transparent opacity-40 transition-opacity group-hover:opacity-100" />
      {/* Decorative brush glyph watermark */}
      <span
        className="pointer-events-none absolute -right-2 -top-3 select-none font-brush text-7xl text-neon-red/[0.06] transition-colors group-hover:text-neon-red/10"
        aria-hidden="true"
      >
        {glyph}
      </span>

      <div className="relative aspect-square w-[104px] shrink-0 self-start overflow-hidden border-r border-border bg-bg sm:w-auto sm:border-b sm:border-r-0">
        <Image
          src={item.image}
          alt={item.name}
          fill
          sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 104px"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>

      <div className="relative flex min-w-0 flex-1 flex-col p-2.5 sm:block sm:p-5">
        <h3 className="mb-2 break-words text-base font-semibold leading-snug text-ink transition-colors group-hover:text-neon-red sm:text-lg">
          {item.name}
        </h3>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-1.5 gap-y-2 sm:mt-5 sm:gap-x-2">
          <span className="font-display text-xl text-gold sm:text-2xl">
            €{item.price.toFixed(2)}
          </span>
          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            {/* The slot keeps the add button in place when the minus button appears */}
            {inCart ? (
              <button
                type="button"
                onClick={handleRemove}
                className={`${controlBase} w-10 sm:w-11`}
                aria-label={`Rimuovi una porzione di ${item.name} dal carrello`}
              >
                <Minus size={18} aria-hidden="true" />
              </button>
            ) : (
              <span aria-hidden="true" className="h-11 w-10 shrink-0 sm:w-11" />
            )}
            <div className="relative">
              {/* Decorative feedback, not announced: the live region below covers it */}
              {change.tick > 0 && (
                <span
                  key={`change-${change.tick}`}
                  aria-hidden="true"
                  className={`pointer-events-none absolute -top-5 right-3 font-display text-base opacity-0 ${
                    change.added
                      ? "text-jade motion-safe:animate-plus-one"
                      : "text-neon-red motion-safe:animate-minus-one"
                  }`}
                >
                  {change.added ? "+1" : "−1"}
                </span>
              )}
              <button
                ref={addButtonRef}
                type="button"
                onClick={handleAdd}
                className={`${controlBase} w-28 gap-1 px-1.5 sm:w-[7.5rem] sm:gap-1.5 sm:px-3`}
                aria-label={
                  inCart
                    ? `Aggiungi ${item.name} al carrello, ${quantity} nel carrello`
                    : `Aggiungi ${item.name} al carrello`
                }
              >
                {inCart ? (
                  <>
                    <span
                      key={`count-${change.tick}`}
                      aria-hidden="true"
                      className={`text-lg tabular-nums leading-none ${change.tick > 0 ? "motion-safe:animate-cart-badge-bounce" : ""}`}
                    >
                      {quantity}
                    </span>
                    <Plus size={18} aria-hidden="true" />
                  </>
                ) : (
                  <>
                    <Plus size={18} aria-hidden="true" />
                    <span aria-hidden="true">Aggiungi</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
        {/* Empty until the user acts, so page load announces nothing */}
        <span role="status" aria-live="polite" className="sr-only">
          {announcement}
        </span>
      </div>
    </div>
  );
};
