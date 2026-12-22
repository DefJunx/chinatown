"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Button } from "./ui/Button";
import { skipFocusReturnOnce } from "@/lib/use-dialog";

export interface SubmittedOrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

/** Snapshot of an order taken at submit time, before the cart is cleared. */
export interface SubmittedOrder {
  items: SubmittedOrderItem[];
  totalPrice: number;
  forks: boolean;
  chopsticks: boolean;
}

interface OrderConfirmationProps {
  order: SubmittedOrder;
  /** Dismisses the confirmation, closes the cart and resets the form. */
  onClose: () => void;
  /** id of the heading, which names the dialog */
  titleId: string;
}

export const cutleryLabel = ({
  forks,
  chopsticks,
}: Pick<SubmittedOrder, "forks" | "chopsticks">) => {
  if (forks && chopsticks) return "forchetta e bacchette";
  if (forks) return "forchetta";
  if (chopsticks) return "bacchette";
  return "nessuna";
};

/**
 * Lasting summary of a submitted order. Meant to sit inside a Modal: the
 * panel must be a flex column with a bounded height. Only the dish list
 * scrolls; the total, cutlery, payment note and actions stay visible.
 */
export const OrderConfirmation: React.FC<OrderConfirmationProps> = ({
  order,
  onClose,
  titleId,
}) => {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Move focus to the heading so screen readers announce the confirmation.
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="mb-4 flex shrink-0 items-center gap-3 pr-10 pt-1">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-jade text-bg shadow-neon-jade motion-safe:animate-scale-in">
          <CheckCircle2 size={22} aria-hidden="true" />
        </div>
        <h2
          id={titleId}
          ref={headingRef}
          tabIndex={-1}
          className="font-display text-xl uppercase tracking-wide text-jade outline-none"
        >
          Ordine inviato!
        </h2>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto pr-1">
        <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-ink-muted">
          Piatti
        </h3>
        <ul className="space-y-2 rounded-lg border border-border bg-surface-raised p-4">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-3 text-ink">
              <span className="min-w-0 break-words">
                {item.quantity}x {item.name}
              </span>
              <span className="shrink-0 font-medium text-gold">
                €{(item.price * item.quantity).toFixed(2)}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4 shrink-0 space-y-3 border-t border-border pt-4">
        <div className="flex items-center justify-between">
          <span className="font-semibold uppercase tracking-wide text-ink-muted">
            Totale:
          </span>
          <span className="neon-text neon-gold-text font-display text-2xl text-gold">
            €{order.totalPrice.toFixed(2)}
          </span>
        </div>

        <p className="text-ink-muted">
          Posate: <span className="text-ink">{cutleryLabel(order)}</span>
        </p>

        <p className="text-ink">
          Ora paga di persona chi organizza l&apos;ordine. Il tuo ordine entra
          nell&apos;ordine di gruppo solo dopo il pagamento.
        </p>

        <div className="flex flex-col gap-3 pt-1 sm:flex-row">
          <Link
            href="/orders"
            // Navigating away: let the page take focus instead of the cart button
            onClick={() => {
              skipFocusReturnOnce();
              onClose();
            }}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-md border border-neon-red/60 bg-neon-red px-5 py-2.5 text-sm font-semibold uppercase tracking-wide text-bg transition-all duration-300 hover:scale-[1.03] hover:shadow-neon-red focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon-red active:scale-95"
          >
            I Miei Ordini
          </Link>
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            className="min-h-[44px] flex-1"
          >
            Chiudi
          </Button>
        </div>
      </div>
    </div>
  );
};
