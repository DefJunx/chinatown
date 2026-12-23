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
  showClose?: boolean;
  className?: string;
  labelClose?: string;
  /** id of the visible title; becomes the dialog's accessible name */
  labelledBy?: string;
  /** id of the message that explains the dialog */
  describedBy?: string;
  role?: "dialog" | "alertdialog";
  /** Focus target on open; the panel when omitted */
  initialFocusRef?: React.RefObject<HTMLElement | null>;
  /** Focus target on close when the opener is gone; see useDialog */
  fallbackFocus?: () => HTMLElement | null;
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
  showClose = true,
  className = "",
  labelClose = "Chiudi",
  labelledBy,
  describedBy,
  role = "dialog",
  initialFocusRef,
  fallbackFocus,
}) => {
  const { present, closing, panelRef } = useDialog({
    open: isOpen,
    onClose,
    initialFocusRef,
    fallbackFocus,
  });

  if (!present || typeof document === "undefined") return null;

  const overlayAnim = closing
    ? "motion-safe:animate-fade-out pointer-events-none"
    : "motion-safe:animate-fade-in";
  const panelAnim = closing
    ? "motion-safe:animate-fade-out"
    : "motion-safe:animate-scale-in";

  // w-screen: the scrollbar returns while the closing animation plays; without it the panel would jump sideways
  return createPortal(
    <div
      className={`fixed inset-0 z-50 flex w-screen items-center justify-center bg-black/70 p-4 backdrop-blur-sm ${overlayAnim}`}
      onClick={onClose}
    >
      <div
        ref={panelRef}
        role={role}
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        tabIndex={-1}
        className={`relative w-full rounded-xl border border-border bg-surface p-6 text-ink shadow-neon-red outline-none ${size} ${panelAnim} ${className}`}
        onClick={(e) => e.stopPropagation()}
      >
        {showClose && (
          <button
            type="button"
            onClick={onClose}
            className="absolute right-2 top-2 z-10 flex h-11 w-11 items-center justify-center rounded-md text-ink-muted transition-all hover:rotate-90 hover:scale-110 hover:text-neon-red focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon-red"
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
