"use client";

import React, { useEffect, useState } from "react";
import { X } from "lucide-react";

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
}

/**
 * Overlay + panel shell with mount/unmount fade animation.
 * Extracted from the original ConfirmDialog isClosing/shouldRender pattern
 * so ConfirmDialog, MiniCart and OrderDetailModal share one behavior.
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
}) => {
  const [isClosing, setIsClosing] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      setIsClosing(false);
    } else if (shouldRender) {
      setIsClosing(true);
      const timer = setTimeout(() => {
        setShouldRender(false);
        setIsClosing(false);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen, shouldRender]);

  if (!shouldRender) return null;

  const isDrawer = variant === "drawer";
  const overlayAnim = isClosing ? "animate-fade-out" : "animate-fade-in";
  const panelAnim = isClosing
    ? isDrawer
      ? "animate-slide-out"
      : "animate-fade-out"
    : isDrawer
      ? "animate-slide-in"
      : "animate-scale-in";

  return (
    <div
      className={`fixed inset-0 z-50 flex ${isDrawer ? "justify-end" : "items-center justify-center p-4"} bg-black/70 backdrop-blur-sm ${overlayAnim}`}
      onClick={onClose}
    >
      <div
        className={`relative border border-border bg-surface text-ink ${isDrawer ? "h-full w-full max-w-md border-y-0 border-r-0" : `w-full rounded-xl ${size} p-6 shadow-neon-red`} ${panelAnim} ${className}`}
        onClick={(e) => e.stopPropagation()}
      >
        {showClose && (
          <button
            onClick={onClose}
            className="absolute right-4 top-4 z-10 text-ink-muted transition-all hover:rotate-90 hover:scale-110 hover:text-neon-red"
            aria-label={labelClose}
          >
            <X size={24} />
          </button>
        )}
        {children}
      </div>
    </div>
  );
};
