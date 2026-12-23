"use client";

import React, { useId } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { formatPrice } from "@/lib/format-price";

interface TrayFootProps {
  /**
   * Open: who the order is for, the total, the error and "Invia ordine".
   * Closed: only the button, which opens the tray. Same button, same place.
   */
  open: boolean;
  totalPrice: number;
  /** Dishes above zero. At zero, sending is off and the reason shows. */
  totalItems: number;
  customerName: string;
  cutlery: string;
  sendError: string | null;
  sending: boolean;
  onOpen: () => void;
}

const controlFocus =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon-red";

/** The tray's foot. Its button is the one red button: "Rivedi e invia" closed, "Invia ordine" open. */
export const TrayFoot: React.FC<TrayFootProps> = ({
  open,
  totalPrice,
  totalItems,
  customerName,
  cutlery,
  sendError,
  sending,
  onOpen,
}) => {
  const reasonId = useId();
  const blocked = open && totalItems === 0;

  return (
    <div className="space-y-2">
      {open && (
        <>
          <p className="truncate text-sm text-ink-muted">
            Per <span className="text-ink">{customerName || "—"}</span>
            {" · posate: "}
            <span className="text-ink">{cutlery}</span>
          </p>
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-base font-semibold text-ink-muted">
              Totale
            </span>
            <span className="whitespace-nowrap font-display text-[28px] tabular-nums leading-8 text-gold">
              {formatPrice(totalPrice)}
            </span>
          </div>
          {sendError && (
            <div
              role="alert"
              className="flex gap-2 rounded-md border border-neon-red/50 bg-neon-red/10 p-3 text-sm text-ink"
            >
              <AlertCircle
                size={18}
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-neon-red"
              />
              <span>{sendError}</span>
            </div>
          )}
          {/* The line is always reserved, so the button does not move when the reason appears */}
          <p
            id={reasonId}
            className={`min-h-5 text-sm text-ink-muted ${blocked ? "" : "invisible"}`}
          >
            Aggiungi almeno un piatto per inviare.
          </p>
        </>
      )}
      {/* aria-disabled, not disabled: a disabled button drops focus. A press while blocked does nothing. */}
      <button
        type={open ? "submit" : "button"}
        onClick={open ? undefined : onOpen}
        aria-disabled={blocked || sending || undefined}
        aria-busy={sending || undefined}
        aria-describedby={blocked ? reasonId : undefined}
        className={`flex h-[52px] w-full items-center justify-center gap-2 rounded-[14px] text-[17px] font-extrabold transition-colors duration-200 motion-reduce:transition-none ${
          blocked
            ? "bg-surface-raised text-ink-muted"
            : "bg-neon-red text-bg shadow-neon-red"
        } ${controlFocus}`}
      >
        {sending && (
          <Loader2
            size={18}
            className="animate-spin motion-reduce:animate-none"
            aria-hidden="true"
          />
        )}
        {sending
          ? "Invio in corso..."
          : open
            ? "Invia ordine"
            : "Rivedi e invia"}
      </button>
    </div>
  );
};
