"use client";

import React, { useId, useRef } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import { Modal } from "./ui/Modal";
import { Button } from "./ui/Button";

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  /** May return a promise; a second confirm is ignored until it settles. */
  onConfirm: () => void | Promise<void>;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "danger" | "warning" | "info";
  /**
   * An action is in progress. Confirm, Annulla, Escape and the backdrop do
   * nothing, and the buttons stay focusable (aria-disabled, not disabled).
   */
  pending?: boolean;
  /** Default true, closes after confirm. Set false when the caller closes the dialog itself. */
  closeOnConfirm?: boolean;
  /** Focus target on close when the opener is gone; see useDialog */
  fallbackFocus?: () => HTMLElement | null;
}

/** Looks inert while pending, without the disabled attribute. */
const pendingClasses = "aria-disabled:cursor-wait aria-disabled:opacity-60 aria-disabled:hover:scale-100";

const variantStyles: Record<
  NonNullable<ConfirmDialogProps["variant"]>,
  { icon: string; bg: string; button: "danger" | "gold" | "jade" }
> = {
  danger: { icon: "text-neon-red", bg: "bg-neon-red/15", button: "danger" },
  warning: { icon: "text-gold", bg: "bg-gold/15", button: "gold" },
  info: { icon: "text-jade", bg: "bg-jade/15", button: "jade" },
};

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Conferma",
  cancelText = "Annulla",
  variant = "warning",
  pending = false,
  closeOnConfirm = true,
  fallbackFocus,
}) => {
  const styles = variantStyles[variant];
  const titleId = useId();
  const messageId = useId();
  // The safest action gets focus: cancelling never destroys anything
  const cancelRef = useRef<HTMLButtonElement>(null);
  // Blocks a second confirm that arrives before `pending` has rendered. Only for a
  // dialog that stays open while its action runs; the others close at once.
  const inFlight = useRef(false);
  // Read live: the ref can change between two clicks of the same render
  const isBlocked = () => pending || (!closeOnConfirm && inFlight.current);

  // Escape, backdrop, the close icon and Annulla all go through here
  const handleClose = () => {
    if (!isBlocked()) onClose();
  };

  const handleConfirm = () => {
    if (isBlocked()) return;
    const result = onConfirm();
    if (!closeOnConfirm && result instanceof Promise) {
      inFlight.current = true;
      const release = () => {
        inFlight.current = false;
      };
      void result.then(release, release);
    }
    if (closeOnConfirm) onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      role="alertdialog"
      labelledBy={titleId}
      describedBy={messageId}
      initialFocusRef={cancelRef}
      fallbackFocus={fallbackFocus}
    >
      <div className="mb-6 flex items-start gap-4">
        <div className={`rounded-full ${styles.bg} p-3 animate-bounce-in`}>
          <AlertTriangle size={24} className={`${styles.icon} animate-wiggle`} />
        </div>
        <div className="flex-1 pt-1">
          <h3
            id={titleId}
            className="font-display text-xl uppercase tracking-wide text-ink"
          >
            {title}
          </h3>
          <p id={messageId} className="mt-2 text-ink-muted">
            {message}
          </p>
        </div>
      </div>

      <div className="flex gap-3">
        {/* aria-disabled keeps focus where it is; the handlers ignore the click */}
        <Button
          ref={cancelRef}
          variant="ghost"
          fullWidth
          aria-disabled={pending || undefined}
          className={pendingClasses}
          onClick={handleClose}
        >
          {cancelText}
        </Button>
        <Button
          variant={styles.button}
          fullWidth
          aria-disabled={pending || undefined}
          className={pendingClasses}
          onClick={handleConfirm}
        >
          {pending && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
          {confirmText}
        </Button>
      </div>
    </Modal>
  );
};
