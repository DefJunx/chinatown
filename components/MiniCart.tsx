"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useCart } from "@/contexts/CartContext";
import { useOrderCheckout } from "@/lib/use-order-checkout";
import { useDialog } from "@/lib/use-dialog";
import {
  X,
  Minus,
  Plus,
  ShoppingBag,
  Loader2,
  AlertCircle,
} from "lucide-react";
import {
  OrderConfirmation,
  cutleryLabel,
  type SubmittedOrder,
} from "./OrderConfirmation";
import { CartCheckoutFields } from "./CartCheckoutFields";
import { Modal } from "./ui/Modal";

interface MiniCartProps {
  /**
   * Ordering is open. When it closes the drawer hides, but a confirmation
   * for an order already sent stays on screen.
   */
  canOrder?: boolean;
}

/** Where focus goes after a dish leaves the cart. */
type PendingFocus =
  | { itemId: string; control: "remove" | "decrement" }
  | "heading";

const controlFocus =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon-red";

export const MiniCart: React.FC<MiniCartProps> = ({ canOrder = true }) => {
  const {
    items,
    updateQuantity,
    removeItem,
    totalPrice,
    isCartOpen,
    setIsCartOpen,
  } = useCart();
  const [confirmedOrder, setConfirmedOrder] = useState<SubmittedOrder | null>(
    null
  );
  const [isConfirmationOpen, setIsConfirmationOpen] = useState(false);
  const cartTitleId = useId();
  const confirmationTitleId = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const pendingFocusRef = useRef<PendingFocus | null>(null);

  // Success closes the cart; the confirmation shows whether or not it was open
  const handleSubmitted = (order: SubmittedOrder) => {
    setConfirmedOrder(order);
    setIsConfirmationOpen(true);
    setIsCartOpen(false);
  };
  const checkout = useOrderCheckout(handleSubmitted);
  const { values, isSending } = checkout;

  const handleClose = () => {
    setIsCartOpen(false);
  };

  const cart = useDialog({
    open: isCartOpen && canOrder,
    onClose: handleClose,
    fallbackFocus: () =>
      document.querySelector<HTMLElement>("[data-cart-trigger]"),
  });

  // Reopening the cart must not bring back an old confirmation
  useEffect(() => {
    if (isCartOpen) {
      setIsConfirmationOpen(false);
    }
  }, [isCartOpen]);

  // Admin closed ordering: hide the drawer, leave any confirmation alone
  useEffect(() => {
    if (!canOrder && isCartOpen) {
      setIsCartOpen(false);
    }
  }, [canOrder, isCartOpen, setIsCartOpen]);

  // Move focus off a control that was just removed, once the list has updated
  useEffect(() => {
    const pending = pendingFocusRef.current;
    if (!pending) return;
    pendingFocusRef.current = null;
    const panel = cart.panelRef.current;
    if (!panel) return;

    let target: HTMLElement | null = null;
    if (pending !== "heading") {
      for (const row of panel.querySelectorAll<HTMLElement>(
        "[data-cart-item]"
      )) {
        if (row.dataset.cartItem === pending.itemId) {
          target = row.querySelector<HTMLElement>(
            `[data-cart-control="${pending.control}"]`
          );
        }
      }
    }
    (target ?? headingRef.current)?.focus({ preventScroll: true });
  }, [items, cart.panelRef]);

  // Every way out of the confirmation leaves a clean state
  const handleDismissConfirmation = () => {
    setIsConfirmationOpen(false);
    setIsCartOpen(false);
  };

  // Removing a dish: focus goes to the same control on the next dish, else the previous, else the heading
  const removeDish = (index: number, control: "remove" | "decrement") => {
    if (isSending) return;
    const neighbour = items[index + 1] ?? items[index - 1];
    pendingFocusRef.current = neighbour
      ? { itemId: neighbour.id, control }
      : "heading";
    removeItem(items[index].id);
  };

  const trimmedName = values.customerName.trim();

  return (
    <>
      {canOrder &&
        cart.present &&
        typeof document !== "undefined" &&
        createPortal(
          <div>
            {/* Overlay */}
            <div
              className={`fixed inset-0 z-40 bg-black/70 backdrop-blur-sm transition-opacity duration-300 ${
                cart.closing
                  ? "pointer-events-none motion-safe:animate-fade-out"
                  : ""
              }`}
              onClick={handleClose}
            />

            {/* Cart Panel: header and footer stay fixed, the middle scrolls */}
            <div
              ref={cart.panelRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={cartTitleId}
              tabIndex={-1}
              className={`fixed right-0 top-0 z-50 flex h-full w-full flex-col border-l border-border bg-surface shadow-neon-red outline-none sm:w-96 ${
                cart.closing
                  ? "motion-safe:animate-slide-out"
                  : "motion-safe:animate-slide-in"
              }`}
            >
              {/* Header */}
              <div className="flex shrink-0 items-center justify-between border-b border-border bg-surface-raised p-4 text-ink">
                <div className="flex items-center gap-2">
                  <ShoppingBag
                    size={24}
                    className="text-neon-red"
                    aria-hidden="true"
                  />
                  <h2
                    id={cartTitleId}
                    ref={headingRef}
                    tabIndex={-1}
                    className="neon-text neon-red-text font-display text-xl uppercase tracking-wide text-neon-red outline-none"
                  >
                    Il Tuo Carrello
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={handleClose}
                  className={`-mr-2 flex h-11 w-11 items-center justify-center rounded-md text-ink-muted transition-all hover:rotate-90 hover:text-neon-red ${controlFocus}`}
                  aria-label="Chiudi carrello"
                >
                  <X size={24} aria-hidden="true" />
                </button>
              </div>

              <form
                onSubmit={checkout.submit}
                noValidate
                className="flex min-h-0 flex-1 flex-col"
              >
                {/* Dishes, then name and cutlery */}
                <div className="min-h-0 flex-1 overflow-y-auto p-4">
                  {items.length === 0 ? (
                    <div className="mt-8 text-center text-ink-muted motion-safe:animate-fade-in">
                      <ShoppingBag
                        size={48}
                        className="mx-auto mb-4 text-border"
                        aria-hidden="true"
                      />
                      <p>Il tuo carrello è vuoto</p>
                    </div>
                  ) : (
                    <>
                      <div className="space-y-4">
                        {items.map((item, index) => (
                          <div
                            key={item.id}
                            data-cart-item={item.id}
                            className="rounded-lg border border-border bg-surface-raised p-4 transition-all duration-200 hover:border-neon-red/50 motion-safe:animate-fade-in-up"
                            style={{ animationDelay: `${index * 50}ms` }}
                          >
                            <div className="mb-2 flex items-start justify-between">
                              <h3 className="flex-1 break-words font-semibold text-ink">
                                {item.name}
                              </h3>
                              <button
                                type="button"
                                data-cart-control="remove"
                                onClick={() => removeDish(index, "remove")}
                                aria-disabled={isSending || undefined}
                                className={`-mr-2 -mt-2 ml-1 flex h-11 w-11 shrink-0 items-center justify-center text-ink-muted transition-all hover:scale-110 hover:text-neon-red active:scale-95 aria-disabled:pointer-events-none aria-disabled:opacity-50 ${controlFocus}`}
                                aria-label={`Rimuovi ${item.name}`}
                              >
                                <X size={18} aria-hidden="true" />
                              </button>
                            </div>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  data-cart-control="decrement"
                                  onClick={() =>
                                    item.quantity <= 1
                                      ? removeDish(index, "decrement")
                                      : !isSending &&
                                        updateQuantity(
                                          item.id,
                                          item.quantity - 1
                                        )
                                  }
                                  aria-disabled={isSending || undefined}
                                  className={`flex h-11 w-11 items-center justify-center rounded-md border border-border bg-surface text-ink transition-all hover:scale-110 hover:border-neon-red/50 active:scale-95 aria-disabled:pointer-events-none aria-disabled:opacity-50 ${controlFocus}`}
                                  aria-label={`Diminuisci quantità di ${item.name}`}
                                >
                                  <Minus size={16} aria-hidden="true" />
                                </button>
                                <span className="w-8 text-center font-medium text-ink transition-all">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    !isSending &&
                                    updateQuantity(item.id, item.quantity + 1)
                                  }
                                  aria-disabled={isSending || undefined}
                                  className={`flex h-11 w-11 items-center justify-center rounded-md border border-border bg-surface text-ink transition-all hover:scale-110 hover:border-neon-red/50 active:scale-95 aria-disabled:pointer-events-none aria-disabled:opacity-50 ${controlFocus}`}
                                  aria-label={`Aumenta quantità di ${item.name}`}
                                >
                                  <Plus size={16} aria-hidden="true" />
                                </button>
                              </div>
                              <span className="font-display text-lg text-gold">
                                €{(item.price * item.quantity).toFixed(2)}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="mt-4">
                        <CartCheckoutFields
                          customerName={values.customerName}
                          onCustomerNameChange={checkout.setCustomerName}
                          nameError={checkout.nameError}
                          nameInputRef={checkout.nameInputRef}
                          forks={values.forks}
                          chopsticks={values.chopsticks}
                          onCutleryChange={checkout.setCutlery}
                          sending={isSending}
                        />
                      </div>
                    </>
                  )}
                </div>

                {/* Footer: total, error and the single submit stay visible */}
                {items.length > 0 && (
                  <div className="shrink-0 space-y-3 border-t border-border bg-surface-raised p-4 motion-safe:animate-fade-in-up">
                    <p className="truncate text-sm text-ink-muted">
                      Per <span className="text-ink">{trimmedName || "—"}</span>
                      {" · posate: "}
                      <span className="text-ink">{cutleryLabel(values)}</span>
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-semibold uppercase tracking-wide text-ink-muted">
                        Totale:
                      </span>
                      <span className="neon-text neon-gold-text font-display text-3xl text-gold transition-all">
                        €{totalPrice.toFixed(2)}
                      </span>
                    </div>
                    {checkout.sendError && (
                      <div
                        role="alert"
                        className="flex gap-2 rounded-md border border-neon-red/50 bg-neon-red/10 p-3 text-sm text-ink"
                      >
                        <AlertCircle
                          size={18}
                          aria-hidden="true"
                          className="mt-0.5 shrink-0 text-neon-red"
                        />
                        <span>{checkout.sendError}</span>
                      </div>
                    )}
                    {/* aria-disabled, not disabled: a disabled button drops focus */}
                    <button
                      type="submit"
                      aria-disabled={isSending || undefined}
                      aria-busy={isSending || undefined}
                      className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md border border-neon-red/60 bg-neon-red px-5 py-2.5 text-sm font-semibold uppercase tracking-wide text-bg transition-all duration-200 ${
                        isSending
                          ? "cursor-wait"
                          : "hover:scale-[1.03] hover:shadow-neon-red active:scale-95"
                      } ${controlFocus}`}
                    >
                      {isSending && (
                        <Loader2
                          size={16}
                          className="animate-spin"
                          aria-hidden="true"
                        />
                      )}
                      {isSending ? "Invio in corso..." : "Invia ordine"}
                    </button>
                  </div>
                )}
              </form>
            </div>
          </div>,
          document.body
        )}

      {/* Order Confirmation: stays until the user dismisses it */}
      {confirmedOrder && (
        <Modal
          isOpen={isConfirmationOpen}
          onClose={handleDismissConfirmation}
          labelClose="Chiudi conferma"
          labelledBy={confirmationTitleId}
          className="flex max-h-[calc(100dvh-5rem)] flex-col overflow-hidden"
        >
          <OrderConfirmation
            order={confirmedOrder}
            onClose={handleDismissConfirmation}
            titleId={confirmationTitleId}
          />
        </Modal>
      )}
    </>
  );
};
