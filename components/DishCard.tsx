"use client";

import Image from "next/image";
import React, { useRef, useState } from "react";
import type { MenuItem } from "@/types";
import { useCart } from "@/contexts/CartContext";
import { formatPrice } from "@/lib/format-price";
import { Minus, Plus } from "lucide-react";

interface DishCardProps {
  item: MenuItem;
  /** Opens the Dish Photo View for this dish. Stable across renders. */
  onOpenPhoto: (item: MenuItem) => void;
}

const controlFocus =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon-red";

export const DishCard: React.FC<DishCardProps> = ({ item, onOpenPhoto }) => {
  const { items, addItem, updateQuantity, removeItem, isHydrated } = useCart();
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const photoButtonRef = useRef<HTMLButtonElement>(null);
  const [announcement, setAnnouncement] = useState("");

  const quantity = isHydrated
    ? (items.find((i) => i.id === item.id)?.quantity ?? 0)
    : 0;
  const inCart = quantity > 0;

  const handleAdd = () => {
    addItem(item);
    setAnnouncement(`${item.name}: ${quantity + 1} nel vassoio`);
  };

  const handleOpenPhoto = () => {
    // Safari does not focus a button on click: focus it here so the dialog returns focus to it on close
    photoButtonRef.current?.focus({ preventScroll: true });
    onOpenPhoto(item);
  };

  const handleRemove = () => {
    const next = quantity - 1;
    // The minus button unmounts at zero: move focus to the add button first.
    if (next <= 0) {
      addButtonRef.current?.focus();
      removeItem(item.id);
    } else {
      updateQuantity(item.id, next);
    }
    setAnnouncement(
      next > 0
        ? `${item.name}: ${next} nel vassoio`
        : `${item.name} rimosso dal vassoio`
    );
  };

  return (
    <li
      data-dish-card
      className="relative flex min-h-[72px] flex-wrap items-center gap-x-3 gap-y-2 px-4 py-1.5 [container-type:inline-size] after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-border after:content-[''] sm:px-0"
    >
      {/* Red edge on the left while the dish is in the cart */}
      {inCart && (
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-[3px] bg-neon-red sm:-left-3"
        />
      )}

      {/* The perch zone: where Ravioli Snow may rest on this row. The button is the zone; its photo is clipped inside it, so the focus outline is not cut */}
      <button
        ref={photoButtonRef}
        type="button"
        data-perch-zone
        onClick={handleOpenPhoto}
        aria-label={`Ingrandisci la foto di ${item.name}`}
        className={`group relative size-14 shrink-0 rounded-xl p-0 ${controlFocus}`}
      >
        <span className="absolute inset-0 overflow-hidden rounded-xl bg-surface">
          <Image
            src={item.image}
            alt=""
            fill
            sizes="56px"
            className="object-cover"
          />
          {/* Hover and keyboard focus only: touch screens never see the overlay */}
          <span
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity duration-150 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:group-focus-visible:opacity-100"
          >
            {/* An SVG in an img cannot take currentColor, so the icon is white in its own file */}
            {/* eslint-disable-next-line @next/next/no-img-element -- static decorative icon, not a photo */}
            <img
              src="/icons/lucide-search.svg"
              alt=""
              width={20}
              height={20}
              className="size-5"
            />
          </span>
        </span>
      </button>

      {/* Name and price. The hidden copy sits at the width the stepper leaves (the row is 198px narrower
          than its content: photo, two gaps, stepper), so the row is already as tall as it gets with a stepper */}
      <div className="grid min-w-0 grow basis-[88px]">
        <div className="col-start-1 row-start-1 min-w-0 self-center">
          {/* break-words: a long single word wraps inside the column at large text sizes instead of running past the row */}
          <h3 className="hyphens-auto break-words text-base font-semibold leading-5 text-ink">
            {item.name}
          </h3>
          <p className="text-[15px] font-bold leading-5 text-gold">
            {formatPrice(item.price)}
          </p>
        </div>
        <div
          aria-hidden="true"
          className="invisible col-start-1 row-start-1 self-start [width:calc(100cqw_-_198px)]"
        >
          <h3 className="hyphens-auto break-words text-base font-semibold leading-5">
            {item.name}
          </h3>
          <p className="text-[15px] font-bold leading-5">
            {formatPrice(item.price)}
          </p>
        </div>
      </div>

      {/* One pill: the add button is always the rightmost control. Centred in the row; the row height is reserved for the stepper, so it stays put when the stepper appears */}
      <div className="ml-auto flex h-11 shrink-0 items-center self-center rounded-full border border-border bg-surface">
        {inCart && (
          <>
            <button
              type="button"
              onClick={handleRemove}
              className={`flex h-11 w-11 items-center justify-center rounded-full text-neon-red ${controlFocus}`}
              aria-label={`Rimuovi una porzione di ${item.name} dal vassoio`}
            >
              <Minus size={18} aria-hidden="true" />
            </button>
            <span
              aria-hidden="true"
              className="min-w-7 text-center text-base font-semibold tabular-nums text-ink"
            >
              {quantity}
            </span>
          </>
        )}
        <button
          ref={addButtonRef}
          type="button"
          onClick={handleAdd}
          className={`flex h-11 w-11 items-center justify-center rounded-full text-neon-red ${controlFocus}`}
          aria-label={
            inCart
              ? `Aggiungi ${item.name} al vassoio, ${quantity} nel vassoio`
              : `Aggiungi ${item.name} al vassoio`
          }
        >
          <Plus size={18} aria-hidden="true" />
        </button>
      </div>

      {/* Empty until the user acts, so page load announces nothing */}
      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </li>
  );
};
