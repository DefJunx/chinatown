"use client";

/* eslint-disable @next/next/no-img-element -- small decorative icon; next/image adds nothing here */

import React from "react";

interface RavioliToggleProps {
  enabled: boolean;
  onToggle: () => void;
}

export const RavioliToggle: React.FC<RavioliToggleProps> = ({
  enabled,
  onToggle,
}) => (
  <button
    type="button"
    onClick={onToggle}
    aria-pressed={enabled}
    aria-label="Pioggia di ravioli"
    title={
      enabled
        ? "Disattiva la pioggia di ravioli"
        : "Attiva la pioggia di ravioli"
    }
    className={`fixed bottom-6 left-6 z-20 flex h-12 w-12 items-center justify-center rounded-full border bg-surface transition-all duration-200 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-bg active:scale-95 ${
      enabled
        ? "border-neon-red/60 text-neon-red shadow-neon-red"
        : "border-border text-ink-muted"
    }`}
  >
    <img
      src="/ravioli/raviolo-crescent.svg"
      alt=""
      width={28}
      height={21}
      draggable={false}
      className={`pointer-events-none transition-opacity ${enabled ? "" : "opacity-40"}`}
    />
    {!enabled && (
      <span
        aria-hidden="true"
        className="pointer-events-none absolute h-0.5 w-8 rotate-45 rounded-full bg-neon-red"
      />
    )}
  </button>
);
