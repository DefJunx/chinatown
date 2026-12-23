"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { skipFocusReturnOnce } from "@/lib/use-dialog";
import { cutleryLabel, type SubmittedOrder } from "@/lib/submitted-order";
import { formatPrice } from "@/lib/format-price";

interface TraySentProps {
  order: SubmittedOrder;
  /** id of the heading, which names the dialog */
  titleId: string;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  /** Dismisses the confirmation */
  onDismiss: () => void;
  /** Dishes started on the menu while the confirmation shows: kept in the cart, named here */
  queued: { count: number; total: number } | null;
}

const controlFocus =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon-red";

/** The two ways out ignore presses for this long, so a second tap on the sent order cannot land on them */
const ACTION_ARM_MS = 400;

/** The confirmation of a sent order: dishes, total, cutlery, payment note, then the two ways out. */
export const TraySent: React.FC<TraySentProps> = ({
  order,
  titleId,
  headingRef,
  onDismiss,
  queued,
}) => {
  // Focus the heading so screen readers announce the confirmation
  useEffect(() => {
    headingRef.current?.focus();
  }, [headingRef]);

  const [armedAt] = useState(() => Date.now() + ACTION_ARM_MS);
  const armed = () => Date.now() >= armedAt;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 items-center gap-3 px-4 pb-3">
        <CheckCircle2
          size={24}
          className="shrink-0 text-jade"
          aria-hidden="true"
        />
        <h2
          id={titleId}
          ref={headingRef}
          tabIndex={-1}
          className="text-lg font-bold text-jade outline-none"
        >
          Ordine inviato!
        </h2>
      </div>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4">
        <ul className="space-y-2 rounded-lg border border-border bg-surface p-4">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-3 text-ink">
              <span className="min-w-0 hyphens-auto break-words">
                {item.quantity}x {item.name}
              </span>
              <span className="shrink-0 font-medium text-gold">
                {formatPrice(item.price * item.quantity)}
              </span>
            </li>
          ))}
        </ul>

        <div className="flex items-baseline justify-between gap-3">
          <span className="text-base font-semibold text-ink-muted">Totale</span>
          <span className="whitespace-nowrap font-display text-[28px] tabular-nums leading-8 text-gold">
            {formatPrice(order.totalPrice)}
          </span>
        </div>

        <p className="text-ink-muted">
          Posate: <span className="text-ink">{cutleryLabel(order)}</span>
        </p>

        <p className="text-ink">
          Ora paga di persona chi organizza l&apos;ordine. Il tuo ordine entra
          nell&apos;ordine di gruppo solo dopo il pagamento.
        </p>

        {queued && (
          <p className="text-ink-muted">
            Nel vassoio ci sono già{" "}
            {queued.count === 1 ? "1 piatto" : `${queued.count} piatti`},{" "}
            {formatPrice(queued.total)}: li ritrovi quando chiudi questa
            conferma.
          </p>
        )}
      </div>

      <div className="flex shrink-0 gap-3 px-4 pt-3">
        <Link
          href="/orders"
          // Navigating away: the order history takes focus, not the tray
          onClick={(event) => {
            if (!armed()) {
              event.preventDefault();
              return;
            }
            skipFocusReturnOnce();
            onDismiss();
          }}
          className={`inline-flex min-h-[52px] flex-1 items-center justify-center rounded-[14px] border border-neon-red/60 bg-neon-red px-4 text-[15px] font-extrabold text-bg transition-colors duration-200 hover:bg-neon-red/90 motion-reduce:transition-none ${controlFocus}`}
        >
          I Miei Ordini
        </Link>
        <Button
          type="button"
          variant="ghost"
          onClick={() => {
            if (armed()) onDismiss();
          }}
          // Sentence case, like the other labels; the important modifier beats the button's uppercase
          className="min-h-[52px] flex-1 rounded-[14px] !normal-case !tracking-normal"
        >
          Chiudi
        </Button>
      </div>
    </div>
  );
};
