"use client";

import React from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useDialog } from "@/lib/use-dialog";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  /** max-width utility class, e.g. "max-w-md" */
  size?: string;
  /** align panel: center (default) or right-side drawer */
  variant?: "center" | "drawer";
  showClose?: boolean;
  className?: string;
  labelClose?: string;
  /** id of the visible title; becomes the dialog's accessible name */
  labelledBy?: string;
  /** accessible name when there is no visible title */
  label?: string;
  /** id of the message that explains the dialog */
  describedBy?: string;
  role?: "dialog" | "alertdialog";
  /** Focus target on open; the panel when omitted */
  initialFocusRef?: React.RefObject<HTMLElement | null>;
}

/**
 * Overlay + panel shell. Focus, Escape, scroll lock and the inert page behind
 * come from useDialog, shared with the cart drawer. Rendered into body so the
 * page behind can be made inert without touching the dialog.
 */
export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  children,
  size = "max-w-md",
  variant = "center",
  showClose = true,
  className = "",
  labelClose = "Chiudi",
  labelledBy,
  label,
  describedBy,
  role = "dialog",
  initialFocusRef,
}) => {
  const { present, closing, panelRef } = useDialog({
    open: isOpen,
    onClose,
    initialFocusRef,
  });

  if (!present || typeof document === "undefined") return null;

  const isDrawer = variant === "drawer";
  const overlayAnim = closing
    ? "motion-safe:animate-fade-out pointer-events-none"
    : "motion-safe:animate-fade-in";
  const panelAnim = closing
    ? isDrawer
      ? "motion-safe:animate-slide-out"
      : "motion-safe:animate-fade-out"
    : isDrawer
      ? "motion-safe:animate-slide-in"
      : "motion-safe:animate-scale-in";

  return createPortal(
    <div
      className={`fixed inset-0 z-50 flex ${isDrawer ? "justify-end" : "items-center justify-center p-4"} bg-black/70 backdrop-blur-sm ${overlayAnim}`}
      onClick={onClose}
    >
      <div
        ref={panelRef}
        role={role}
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-label={labelledBy ? undefined : label}
        aria-describedby={describedBy}
        tabIndex={-1}
        className={`relative border border-border bg-surface text-ink outline-none ${isDrawer ? "h-full w-full max-w-md border-y-0 border-r-0" : `w-full rounded-xl ${size} p-6 shadow-neon-red`} ${panelAnim} ${className}`}
        onClick={(e) => e.stopPropagation()}
      >
        {showClose && (
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 z-10 rounded-md p-1 text-ink-muted transition-all hover:rotate-90 hover:scale-110 hover:text-neon-red focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon-red"
            aria-label={labelClose}
          >
            <X size={24} aria-hidden="true" />
          </button>
        )}
        {children}
      </div>
    </div>,
    document.body
  );
};
