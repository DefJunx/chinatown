"use client";

import React, { useId, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { X } from "lucide-react";
import type { MenuItem } from "@/types";
import { formatPrice } from "@/lib/format-price";
import { useDialog } from "@/lib/use-dialog";

interface DishPhotoViewProps {
  /** The dish to enlarge, or null when closed */
  item: MenuItem | null;
  onClose: () => void;
}

const controlFocus =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon-red";

/**
 * The Dish Photo View: one dish's photo enlarged in the centre of the screen,
 * with its name and price below. Mounted once by MenuGrid. Focus, Escape and
 * scroll lock come from useDialog. The photo is square, never above 768px,
 * and shrinks to fit the viewport; the caption (7.5rem reserved with the
 * margins) always fits beneath it.
 */
export const DishPhotoView: React.FC<DishPhotoViewProps> = ({
  item,
  onClose,
}) => {
  const { present, closing, panelRef } = useDialog({
    open: item !== null,
    onClose,
  });
  // Keeps the last dish while the closing animation plays
  const [shown, setShown] = useState<MenuItem | null>(item);
  // Derived during render: a different dish replaces the one on screen
  if (item && item !== shown) setShown(item);

  const titleId = useId();
  // Load state is keyed by dish id, so it resets whenever another dish opens
  const [loadedId, setLoadedId] = useState<string | null>(null);

  if (!present || !shown || typeof document === "undefined") return null;

  const loaded = loadedId === shown.id;

  const overlayAnim = closing
    ? "motion-safe:animate-fade-out pointer-events-none"
    : "motion-safe:animate-fade-in";
  const contentAnim = closing
    ? "motion-safe:animate-fade-out"
    : "motion-safe:animate-scale-in";

  // w-screen: the scrollbar returns while the closing animation plays; without it the photo would jump sideways
  return createPortal(
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      tabIndex={-1}
      className={`fixed inset-0 z-50 flex w-screen flex-col items-center justify-center bg-black/70 outline-none backdrop-blur-sm ${overlayAnim}`}
      onClick={(event) => {
        // Only the empty screen outside the photo and caption closes it
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Chiudi"
        className={`absolute right-[max(0.5rem,env(safe-area-inset-right))] top-[max(0.5rem,env(safe-area-inset-top))] z-10 flex size-11 items-center justify-center rounded-full bg-black/60 text-ink transition-colors hover:text-neon-red ${controlFocus}`}
      >
        <X size={24} aria-hidden="true" />
      </button>

      {/* The caption box is wider than the photo: only the photo and the text catch clicks, so the space beside them closes the view */}
      <div
        className={`pointer-events-none flex flex-col items-center ${contentAnim}`}
      >
        <div className="pointer-events-auto relative size-[min(768px,calc(100vw_-_2rem_-_env(safe-area-inset-left)_-_env(safe-area-inset-right)),calc(100dvh_-_7.5rem_-_env(safe-area-inset-top)_-_env(safe-area-inset-bottom)))] overflow-hidden rounded-xl bg-surface">
          {/* The small thumbnail, already on the page: same src and sizes as the card, so it comes from cache */}
          <Image
            src={shown.image}
            alt=""
            fill
            sizes="56px"
            className="scale-110 object-cover blur-2xl"
          />
          {/* The large photo, fetched only on opening. If it fails, the blurred thumbnail stays */}
          <Image
            src={shown.image}
            alt=""
            fill
            sizes="(min-width: 768px) 768px, 100vw"
            className={`object-contain transition-opacity duration-300 motion-reduce:transition-none ${loaded ? "opacity-100" : "opacity-0"}`}
            onLoad={() => setLoadedId(shown.id)}
          />
        </div>

        <div className="flex h-[5.5rem] w-[min(768px,calc(100vw_-_2rem))] flex-col items-center gap-1 px-4 pt-2 text-center">
          <h2
            id={titleId}
            className="pointer-events-auto line-clamp-2 text-lg font-semibold leading-6 text-ink"
          >
            {shown.name}
          </h2>
          <p className="pointer-events-auto text-[15px] font-bold leading-5 text-gold">
            {formatPrice(shown.price)}
          </p>
        </div>
      </div>
    </div>,
    document.body
  );
};
