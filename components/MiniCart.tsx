"use client";

import React, { useState, useEffect } from "react";
import { useCart } from "@/contexts/CartContext";
import { useOrderCheckout } from "@/lib/use-order-checkout";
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
  const [isClosing, setIsClosing] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);

  // Success closes the cart; the confirmation shows whether or not it was open
  const handleSubmitted = (order: SubmittedOrder) => {
    setConfirmedOrder(order);
    setIsConfirmationOpen(true);
    setIsCartOpen(false);
  };
  const checkout = useOrderCheckout(handleSubmitted);
  const { values, isSending } = checkout;

  useEffect(() => {
    if (isCartOpen) {
      setShouldRender(true);
      setIsClosing(false);
    } else if (shouldRender) {
      setIsClosing(true);
      const timer = setTimeout(() => {
        setShouldRender(false);
        setIsClosing(false);
      }, 300); // Match animation duration
      return () => clearTimeout(timer);
    }
  }, [isCartOpen, shouldRender]);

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

  const handleClose = () => {
    setIsCartOpen(false);
  };

  // Every way out of the confirmation leaves a clean state
  const handleDismissConfirmation = () => {
    setIsConfirmationOpen(false);
    setIsCartOpen(false);
  };

  const trimmedName = values.customerName.trim();

  return (
    <>
      {canOrder && shouldRender && (
        <>
          {/* Overlay */}
          <div
            className={`fixed inset-0 z-40 bg-black/70 backdrop-blur-sm transition-opacity duration-300 ${
              isClosing ? "animate-fade-out" : ""
            }`}
            onClick={handleClose}
          />

          {/* Cart Panel: header and footer stay fixed, the middle scrolls */}
          <div
            className={`fixed right-0 top-0 z-50 flex h-full w-full flex-col border-l border-border bg-surface shadow-neon-red sm:w-96 ${
              isClosing ? "animate-slide-out" : "animate-slide-in"
            }`}
          >
            {/* Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-border bg-surface-raised p-4 text-ink">
              <div className="flex items-center gap-2">
                <ShoppingBag size={24} className="text-neon-red" />
                <h2 className="neon-text neon-red-text font-display text-xl uppercase tracking-wide text-neon-red">
                  Il Tuo Carrello
                </h2>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="rounded-md p-1 text-ink-muted transition-all hover:rotate-90 hover:text-neon-red"
                aria-label="Chiudi carrello"
              >
                <X size={24} />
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
                  <div className="mt-8 animate-fade-in text-center text-ink-muted">
                    <ShoppingBag
                      size={48}
                      className="mx-auto mb-4 text-border"
                    />
                    <p>Il tuo carrello è vuoto</p>
                  </div>
                ) : (
                  <>
                    <div className="space-y-4">
                      {items.map((item, index) => (
                        <div
                          key={item.id}
                          className="animate-fade-in-up rounded-lg border border-border bg-surface-raised p-4 transition-all duration-200 hover:border-neon-red/50"
                          style={{ animationDelay: `${index * 50}ms` }}
                        >
                          <div className="mb-2 flex items-start justify-between">
                            <h3 className="flex-1 font-semibold text-ink">
                              {item.name}
                            </h3>
                            <button
                              type="button"
                              onClick={() => removeItem(item.id)}
                              disabled={isSending}
                              className="ml-2 text-ink-muted transition-all hover:scale-110 hover:text-neon-red active:scale-95 disabled:pointer-events-none disabled:opacity-50"
                              aria-label={`Remove ${item.name}`}
                            >
                              <X size={18} />
                            </button>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(item.id, item.quantity - 1)
                                }
                                disabled={isSending}
                                className="rounded-md border border-border bg-surface p-1 text-ink transition-all hover:scale-110 hover:border-neon-red/50 active:scale-95 disabled:pointer-events-none disabled:opacity-50"
                                aria-label="Diminuisci quantità"
                              >
                                <Minus size={16} />
                              </button>
                              <span className="w-8 text-center font-medium text-ink transition-all">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(item.id, item.quantity + 1)
                                }
                                disabled={isSending}
                                className="rounded-md border border-border bg-surface p-1 text-ink transition-all hover:scale-110 hover:border-neon-red/50 active:scale-95 disabled:pointer-events-none disabled:opacity-50"
                                aria-label="Aumenta quantità"
                              >
                                <Plus size={16} />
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
                        disabled={isSending}
                      />
                    </div>
                  </>
                )}
              </div>

              {/* Footer: total, error and the single submit stay visible */}
              {items.length > 0 && (
                <div className="shrink-0 animate-fade-in-up space-y-3 border-t border-border bg-surface-raised p-4">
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
                  <button
                    type="submit"
                    disabled={isSending}
                    aria-busy={isSending || undefined}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md border border-neon-red/60 bg-neon-red px-5 py-2.5 text-sm font-semibold uppercase tracking-wide text-bg transition-all duration-200 enabled:hover:scale-[1.03] enabled:hover:shadow-neon-red enabled:active:scale-95 disabled:cursor-wait"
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
        </>
      )}

      {/* Order Confirmation: stays until the user dismisses it */}
      {confirmedOrder && (
        <Modal
          isOpen={isConfirmationOpen}
          onClose={handleDismissConfirmation}
          labelClose="Chiudi conferma"
          className="flex max-h-[calc(100dvh-5rem)] flex-col overflow-hidden"
        >
          <OrderConfirmation
            order={confirmedOrder}
            onClose={handleDismissConfirmation}
          />
        </Modal>
      )}
    </>
  );
};
