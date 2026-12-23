"use client";

/* eslint-disable @next/next/no-img-element -- small decorative icon; next/image adds nothing here */

import React from "react";

interface RavioliToggleProps {
  enabled: boolean;
  onToggle: () => void;
  /** Icon button for the desktop header, or a full-width row in the phone menu */
  variant?: "icon" | "row";
}

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon-red";

export const RavioliToggle: React.FC<RavioliToggleProps> = ({
  enabled,
  onToggle,
  variant = "icon",
}) => {
  const icon = (
    <img
      src="/ravioli/raviolo-crescent.svg"
      alt=""
      width={28}
      height={21}
      draggable={false}
      className={`pointer-events-none transition-opacity ${enabled ? "" : "opacity-40"}`}
    />
  );

  if (variant === "row") {
    return (
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={enabled}
        className={`flex min-h-11 w-full items-center gap-3 rounded-md px-4 py-2 text-left text-sm font-medium uppercase tracking-wide text-ink-muted transition-colors hover:text-ink ${focusRing}`}
      >
        {icon}
        <span>Pioggia di ravioli</span>
        <span className="ml-auto text-ink-muted">
          {enabled ? "Accesa" : "Spenta"}
        </span>
      </button>
    );
  }

  return (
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
      className={`relative flex h-11 w-11 items-center justify-center rounded-full border bg-surface transition-colors hover:border-neon-red/60 ${focusRing} ${
        enabled
          ? "border-neon-red/60 text-neon-red"
          : "border-border text-ink-muted"
      }`}
    >
      {icon}
      {!enabled && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute h-0.5 w-8 rotate-45 rounded-full bg-neon-red"
        />
      )}
    </button>
  );
};
