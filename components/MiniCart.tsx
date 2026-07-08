"use client";

import React, { useState, useEffect } from "react";
import { useCart } from "@/contexts/CartContext";
import { X, Minus, Plus, ShoppingBag } from "lucide-react";
import { OrderForm } from "./OrderForm";

export const MiniCart: React.FC = () => {
  const {
    items,
    updateQuantity,
    removeItem,
    totalPrice,
    isCartOpen,
    setIsCartOpen,
  } = useCart();
  const [isOrderFormOpen, setIsOrderFormOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);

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

  const handlePlaceOrder = () => {
    setIsOrderFormOpen(true);
  };

  const handleClose = () => {
    setIsCartOpen(false);
  };

  if (!shouldRender) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 z-40 bg-black/70 backdrop-blur-sm transition-opacity duration-300 ${
          isClosing ? "animate-fade-out" : ""
        }`}
        onClick={handleClose}
      />

      {/* Cart Panel */}
      <div className={`fixed right-0 top-0 z-50 flex h-full w-full flex-col border-l border-border bg-surface shadow-neon-red sm:w-96 ${
        isClosing ? "animate-slide-out" : "animate-slide-in"
      }`}>
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border bg-surface-raised p-4 text-ink">
          <div className="flex items-center gap-2">
            <ShoppingBag size={24} className="text-neon-red" />
            <h2 className="font-display text-xl uppercase tracking-wide text-neon-red neon-text neon-red-text">
              Il Tuo Carrello
            </h2>
          </div>
          <button
            onClick={handleClose}
            className="rounded-md p-1 text-ink-muted transition-all hover:rotate-90 hover:text-neon-red"
            aria-label="Chiudi carrello"
          >
            <X size={24} />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4">
          {items.length === 0 ? (
            <div className="mt-8 text-center text-ink-muted animate-fade-in">
              <ShoppingBag size={48} className="mx-auto mb-4 text-border" />
              <p>Il tuo carrello è vuoto</p>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item, index) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-border bg-surface-raised p-4 animate-fade-in-up transition-all duration-200 hover:border-neon-red/50"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="mb-2 flex items-start justify-between">
                    <h3 className="flex-1 font-semibold text-ink">
                      {item.name}
                    </h3>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="ml-2 text-ink-muted transition-all hover:scale-110 hover:text-neon-red active:scale-95"
                      aria-label={`Remove ${item.name}`}
                    >
                      <X size={18} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          updateQuantity(item.id, item.quantity - 1)
                        }
                        className="rounded-md border border-border bg-surface p-1 text-ink transition-all hover:scale-110 hover:border-neon-red/50 active:scale-95"
                        aria-label="Diminuisci quantità"
                      >
                        <Minus size={16} />
                      </button>
                      <span className="w-8 text-center font-medium text-ink transition-all">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() =>
                          updateQuantity(item.id, item.quantity + 1)
                        }
                        className="rounded-md border border-border bg-surface p-1 text-ink transition-all hover:scale-110 hover:border-neon-red/50 active:scale-95"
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
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-border bg-surface-raised p-4 animate-fade-in-up">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-lg font-semibold uppercase tracking-wide text-ink-muted">
                Totale:
              </span>
              <span className="font-display text-3xl text-gold neon-text neon-gold-text transition-all">
                €{totalPrice.toFixed(2)}
              </span>
            </div>
            <button
              onClick={handlePlaceOrder}
              className="w-full rounded-md border border-neon-red/60 bg-neon-red py-3 font-semibold uppercase tracking-wide text-white transition-all duration-200 hover:scale-[1.03] hover:shadow-neon-red active:scale-95"
            >
              Effettua Ordine
            </button>
          </div>
        )}
      </div>

      {/* Order Form Modal */}
      <OrderForm
        isOpen={isOrderFormOpen}
        onClose={() => setIsOrderFormOpen(false)}
        onSuccess={() => {
          setIsOrderFormOpen(false);
          handleClose();
        }}
      />
    </>
  );
};
