"use client";

import React from "react";
import Image from "next/image";
import type { CartItem } from "@/types";

/** Up to this many dishes show a photo each; more than this show three photos and "+N" */
const MAX_TRAY_PHOTOS = 4;
const PHOTOS_WITH_MORE = 3;

interface TrayPhotosProps {
  /** Dishes with a quantity above zero, in tray order */
  items: CartItem[];
  /** Dishes chosen just now: their photo pops in */
  popIds: ReadonlySet<string>;
}

/** Overlapping photos, each with its count; with more than four dishes three photos and "+N". The total beside it says the same in words. */
export const TrayPhotos: React.FC<TrayPhotosProps> = ({ items, popIds }) => {
  const shown =
    items.length > MAX_TRAY_PHOTOS ? items.slice(0, PHOTOS_WITH_MORE) : items;
  const more = items.length - shown.length;

  return (
    <div className="flex min-w-0 items-center" aria-hidden="true">
      {shown.map((item, index) => (
        <span
          key={item.id}
          // Earlier photos sit on top, so each count badge stays clear of the photo after it
          style={{ zIndex: shown.length - index }}
          className={`relative size-11 shrink-0 rounded-full border-2 border-surface-raised bg-surface ${
            index > 0 ? "-ml-4" : ""
          } ${popIds.has(item.id) ? "motion-safe:animate-tray-pop" : ""}`}
        >
          <Image
            src={item.image}
            alt=""
            fill
            sizes="44px"
            className="rounded-full object-cover"
          />
          <span className="absolute -right-1.5 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-neon-red px-1 text-xs font-extrabold leading-none text-bg">
            {item.quantity}
          </span>
        </span>
      ))}
      {more > 0 && (
        <span
          // Clear of the last photo's count badge, which sits at its top right corner, even with two digits
          style={{ zIndex: MAX_TRAY_PHOTOS + 1 }}
          className="ml-5 flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-surface-raised bg-surface-raised text-sm font-bold text-ink"
        >
          +{more}
        </span>
      )}
    </div>
  );
};
