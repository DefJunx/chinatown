"use client";

import React from "react";

type Variant = "red" | "gold" | "jade" | "muted";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: Variant;
  glow?: boolean;
}

const variantStyles: Record<Variant, string> = {
  red: "bg-neon-red/15 text-neon-red border-neon-red/40",
  gold: "bg-gold/15 text-gold border-gold/40",
  jade: "bg-jade/15 text-jade border-jade/40",
  muted: "bg-surface-raised text-ink-muted border-border",
};

export const Badge: React.FC<BadgeProps> = ({
  variant = "red",
  glow = false,
  className = "",
  children,
  ...props
}) => (
  <span
    className={`inline-flex items-center justify-center rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide ${variantStyles[variant]} ${glow ? "shadow-neon-red" : ""} ${className}`}
    {...props}
  >
    {children}
  </span>
);
