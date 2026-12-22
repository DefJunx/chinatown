"use client";

import Image from "next/image";
import React, { useState, useEffect } from "react";
import type { MenuItem } from "@/types";
import { useCart } from "@/contexts/CartContext";
import { Plus, Check } from "lucide-react";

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

export const DishCard: React.FC<DishCardProps> = ({ item }) => {
  const { addItem } = useCart();
  const [isAdding, setIsAdding] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    if (showSuccess) {
      const timer = setTimeout(() => {
        setShowSuccess(false);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [showSuccess]);

  const handleAddToCart = () => {
    setIsAdding(true);
    addItem(item);

    setTimeout(() => {
      setIsAdding(false);
      setShowSuccess(true);
    }, 200);
  };

  const glyph = categoryGlyph[item.category] ?? "菜";

  return (
    <div data-dish-card className="group relative animate-fade-in-up overflow-hidden rounded-xl border border-border bg-surface transition-all duration-300 hover:-translate-y-0.5 hover:border-neon-red/50 hover:shadow-neon-red">
      {/* Neon top accent */}
      <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-neon-red to-transparent opacity-40 transition-opacity group-hover:opacity-100" />
      {/* Decorative brush glyph watermark */}
      <span
        className="pointer-events-none absolute -right-2 -top-3 select-none font-brush text-7xl text-neon-red/[0.06] transition-colors group-hover:text-neon-red/10"
        aria-hidden="true"
      >
        {glyph}
      </span>

      <div className="relative aspect-square overflow-hidden border-b border-border bg-bg">
        <Image
          src={item.image}
          alt={item.name}
          fill
          sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>

      <div className="relative p-5">
        <h3 className="mb-2 text-lg font-semibold text-ink transition-colors group-hover:text-neon-red">
          {item.name}
        </h3>
        <div className="mt-5 flex items-center justify-between">
          <span className="font-display text-2xl text-gold">
            €{item.price.toFixed(2)}
          </span>
          <button
            onClick={handleAddToCart}
            disabled={isAdding || showSuccess}
            className={`flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-semibold uppercase tracking-wide transition-all duration-300 ${
              showSuccess
                ? "animate-success-bounce border-jade/60 bg-jade text-bg"
                : isAdding
                  ? "scale-95 border-neon-red bg-neon-red text-white"
                  : "border-neon-red/50 bg-transparent text-neon-red hover:scale-105 hover:bg-neon-red hover:text-white hover:shadow-neon-red active:scale-95"
            }`}
            aria-label={`Aggiungi ${item.name} al carrello`}
          >
            {showSuccess ? (
              <>
                <Check size={18} className="animate-scale-in" />
                <span>Aggiunto!</span>
              </>
            ) : (
              <>
                <Plus size={18} className={isAdding ? "animate-spin" : ""} />
                <span>Aggiungi</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
