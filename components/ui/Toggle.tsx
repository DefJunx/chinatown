"use client";

import React from "react";

interface ToggleProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
  label?: string;
  accent?: "jade" | "gold" | "red";
}

const accentTrack: Record<NonNullable<ToggleProps["accent"]>, string> = {
  jade: "bg-jade shadow-neon-jade",
  gold: "bg-gold shadow-neon-gold",
  red: "bg-neon-red shadow-neon-red",
};

export const Toggle: React.FC<ToggleProps> = ({
  checked,
  onChange,
  disabled = false,
  label,
  accent = "jade",
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    disabled={disabled}
    onClick={() => onChange(!checked)}
    className={`relative inline-flex h-8 w-14 flex-shrink-0 items-center rounded-full border border-border transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-50 ${checked ? accentTrack[accent] : "bg-surface-raised"}`}
  >
    <span
      className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-md transition-transform duration-300 ${checked ? "translate-x-7" : "translate-x-1"}`}
    />
  </button>
);
