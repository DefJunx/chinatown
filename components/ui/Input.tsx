"use client";

import React from "react";

export const inputClass =
  "w-full rounded-md border border-border bg-surface px-4 py-2.5 text-ink placeholder:text-ink-muted/60 transition-all focus:border-neon-red focus:outline-none focus:ring-2 focus:ring-neon-red/40";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className = "", ...props }, ref) => {
  return <input ref={ref} className={`${inputClass} ${className}`} {...props} />;
});
Input.displayName = "Input";

interface FieldProps {
  label: string;
  htmlFor?: string;
  hint?: string;
  /** Label in sentence case instead of the default uppercase */
  sentenceCase?: boolean;
  children: React.ReactNode;
}

export const Field: React.FC<FieldProps> = ({
  label,
  htmlFor,
  hint,
  sentenceCase,
  children,
}) => (
  <div className="space-y-1.5">
    <label
      htmlFor={htmlFor}
      className={`block text-sm font-medium text-ink-muted ${sentenceCase ? "" : "uppercase tracking-wide"}`}
    >
      {label}
    </label>
    {children}
    {hint && <p className="text-xs text-ink-muted">{hint}</p>}
  </div>
);
