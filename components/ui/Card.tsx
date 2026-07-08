"use client";

import React from "react";

type Glow = "none" | "red" | "gold" | "jade";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  glow?: Glow;
  raised?: boolean;
}

const glowStyles: Record<Glow, string> = {
  none: "",
  red: "hover:shadow-neon-red hover:border-neon-red/50",
  gold: "hover:shadow-neon-gold hover:border-gold/50",
  jade: "hover:shadow-neon-jade hover:border-jade/50",
};

export const Card: React.FC<CardProps> = ({
  glow = "none",
  raised = false,
  className = "",
  children,
  ...props
}) => (
  <div
    className={`rounded-xl border border-border ${raised ? "bg-surface-raised" : "bg-surface"} transition-all duration-300 ${glowStyles[glow]} ${className}`}
    {...props}
  >
    {children}
  </div>
);
