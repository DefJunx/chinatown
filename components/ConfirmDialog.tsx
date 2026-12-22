"use client";

import React, { useId, useRef } from "react";
import { AlertTriangle } from "lucide-react";
import { Modal } from "./ui/Modal";
import { Button } from "./ui/Button";

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "danger" | "warning" | "info";
}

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
}) => {
  const styles = variantStyles[variant];
  const titleId = useId();
  const messageId = useId();
  // The safest action gets focus: cancelling never destroys anything
  const cancelRef = useRef<HTMLButtonElement>(null);

  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      role="alertdialog"
      labelledBy={titleId}
      describedBy={messageId}
      initialFocusRef={cancelRef}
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
        <Button
          ref={cancelRef}
          variant="ghost"
          fullWidth
          onClick={onClose}
        >
          {cancelText}
        </Button>
        <Button variant={styles.button} fullWidth onClick={handleConfirm}>
          {confirmText}
        </Button>
      </div>
    </Modal>
  );
};
