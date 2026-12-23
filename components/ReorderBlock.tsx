"use client";

import React, { useId } from "react";
import Image from "next/image";
import { useCart } from "@/contexts/CartContext";
import { formatPrice } from "@/lib/format-price";
import type { UsualOrder } from "@/lib/reorder";
import { LARGE_SCREEN_QUERY } from "@/lib/use-media-query";
import { ORDER_TRAY_TITLE_ID } from "./OrderTray";

/** Most dish photos shown before the "+N" badge */
const MAX_PHOTOS = 4;

/** "Il solito?": the colleague's most recent Order, at today's prices, added in one tap. */
export function ReorderBlock({ usual }: { usual: UsualOrder }) {
  const { totalItems, addItems, setIsCartOpen } = useCart();
  const titleId = useId();

  const shown = usual.lines.slice(0, MAX_PHOTOS);
  const more = usual.lines.length - shown.length;
  const names = usual.lines
    .map(({ item, quantity }) => `${quantity} × ${item.name}`)
    .join(", ");

  const addUsual = () => {
    addItems(usual.lines);
    setIsCartOpen(true);
    // On large screens the column is already on the page: focus moves to it, nothing is sent
    if (window.matchMedia(LARGE_SCREEN_QUERY).matches) {
      window.requestAnimationFrame(() =>
        document.getElementById(ORDER_TRAY_TITLE_ID)?.focus()
      );
    }
  };

  return (
    <section
      aria-labelledby={titleId}
      className="-mx-4 border-b border-border px-4 pb-6 pt-6 sm:mx-0 sm:px-0"
    >
      <h2 id={titleId} className="text-lg font-semibold text-ink">
        Il solito?
      </h2>

      {/* Phones: photos and names, then total and button. From 640px: one row */}
      <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="flex shrink-0 items-center" aria-hidden="true">
            {shown.map(({ item }, index) => (
              <span
                key={item.id}
                className={`relative size-11 overflow-hidden rounded-full border-2 border-bg bg-surface ${
                  index > 0 ? "-ml-3" : ""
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
            ))}
            {more > 0 && (
              <span className="-ml-3 flex size-11 items-center justify-center rounded-full border-2 border-bg bg-surface-raised text-sm font-semibold text-ink">
                +{more}
              </span>
            )}
          </div>
          <p className="min-w-0 flex-1 text-sm leading-5 text-ink-muted">
            {names}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 sm:shrink-0 sm:justify-end">
          <span className="text-lg font-bold text-gold">
            {formatPrice(usual.total)}
          </span>
          <button
            type="button"
            onClick={addUsual}
            className="flex min-h-11 items-center rounded-md border border-neon-red/60 px-4 py-2 text-left text-base font-semibold text-neon-red transition-colors hover:bg-neon-red/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon-red"
          >
            {totalItems > 0 ? "Aggiungi il solito" : "Ordina il solito"}
          </button>
        </div>
      </div>

      {usual.skipped.length > 0 && (
        <p className="mt-3 text-sm text-ink-muted">
          Non più disponibili: {usual.skipped.join(", ")}.
        </p>
      )}
    </section>
  );
}
