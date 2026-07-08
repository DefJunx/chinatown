"use client";

import React, { useState, useEffect } from "react";
import { useCart } from "@/contexts/CartContext";
import { useUserProfile } from "@/contexts/UserProfileContext";
import { db, id } from "@/lib/instant";
import { toast } from "sonner";
import { Modal } from "./ui/Modal";
import { Button } from "./ui/Button";
import { Field, Input } from "./ui/Input";

interface OrderFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const OrderForm: React.FC<OrderFormProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { items, totalPrice, clearCart } = useCart();
  const { user, profile } = useUserProfile();
  const [customerName, setCustomerName] = useState("");
  const [forks, setForks] = useState(false);
  const [chopsticks, setChopsticks] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [preferencesInitialized, setPreferencesInitialized] = useState(false);

  // Initialize form with profile data when modal opens
  useEffect(() => {
    if (isOpen && profile && !preferencesInitialized) {
      // Set customer name from profile
      const fullName = `${profile.firstName} ${profile.lastName}`.trim();
      if (fullName) {
        setCustomerName(fullName);
      }

      // Set cutlery preference
      if (profile.preferredCutlery === "forks") {
        setForks(true);
        setChopsticks(false);
      } else if (profile.preferredCutlery === "chopsticks") {
        setForks(false);
        setChopsticks(true);
      } else {
        setForks(false);
        setChopsticks(false);
      }
      setPreferencesInitialized(true);
    }
  }, [isOpen, profile, preferencesInitialized]);

  // Reset preferences initialization when modal closes
  useEffect(() => {
    if (!isOpen) {
      setPreferencesInitialized(false);
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName) return;

    setIsSubmitting(true);

    try {
      // Submit order to InstantDB
      const orderData: any = {
        customerName,
        items: items.map((item) => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          category: item.category,
        })),
        totalPrice,
        status: "pending",
        createdAt: Date.now(),
      };

      // Include userId if user is authenticated
      if (user) {
        orderData.userId = user.id;
      }

      // Only include forks/chopsticks if they are selected
      if (forks) {
        orderData.forks = 1;
      }
      if (chopsticks) {
        orderData.chopsticks = 1;
      }

      await db.transact([db.tx.orders[id()].update(orderData)]);

      // Clear cart and show success
      clearCart();
      setShowSuccess(true);

      // Reset form
      setCustomerName("");
      setForks(false);
      setChopsticks(false);

      // Close after 2 seconds
      setTimeout(() => {
        setShowSuccess(false);
        onSuccess();
      }, 2000);
    } catch (error) {
      console.error("Failed to submit order:", error);
      toast.error("Impossibile inviare l'ordine. Riprova.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const cutleryRow = (checked: boolean) =>
    `flex cursor-pointer items-center gap-3 rounded-md border p-3 transition-all ${
      checked
        ? "border-neon-red/60 bg-neon-red/10 text-ink"
        : "border-border bg-surface-raised text-ink-muted hover:border-neon-red/40"
    }`;

  return (
    <Modal isOpen={isOpen} onClose={onClose} showClose={!showSuccess}>
      {showSuccess ? (
        <div className="py-8 text-center animate-bounce-in">
          <div className="mb-4 flex items-center justify-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-jade text-5xl font-bold text-bg shadow-neon-jade animate-scale-in">
              ✓
            </div>
          </div>
          <h2 className="mb-2 font-display text-2xl uppercase tracking-wide text-ink">
            Ordine Effettuato!
          </h2>
          <p className="text-ink-muted">
            Il tuo ordine è stato inviato con successo.
          </p>
        </div>
      ) : (
        <>
          <h2 className="mb-5 font-display text-2xl uppercase tracking-wide text-neon-red neon-text neon-red-text">
            Completa il Tuo Ordine
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Field label="Il Tuo Nome" htmlFor="customerName">
              <Input
                type="text"
                id="customerName"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
                placeholder="Inserisci il tuo nome"
              />
            </Field>

            <div>
              <label className="mb-2 block text-sm font-medium uppercase tracking-wide text-ink-muted">
                Posate
              </label>
              <div className="space-y-2">
                <label className={cutleryRow(forks)}>
                  <input
                    type="checkbox"
                    checked={forks}
                    onChange={(e) => setForks(e.target.checked)}
                    className="h-4 w-4 accent-neon-red"
                  />
                  <span className="text-sm">Forchetta</span>
                </label>
                <label className={cutleryRow(chopsticks)}>
                  <input
                    type="checkbox"
                    checked={chopsticks}
                    onChange={(e) => setChopsticks(e.target.checked)}
                    className="h-4 w-4 accent-neon-red"
                  />
                  <span className="text-sm">Bacchette</span>
                </label>
              </div>
            </div>

            <div className="mt-4 rounded-lg border border-border bg-surface-raised p-4">
              <div className="flex items-center justify-between">
                <span className="font-semibold uppercase tracking-wide text-ink-muted">
                  Totale:
                </span>
                <span className="font-display text-2xl text-gold neon-text neon-gold-text">
                  €{totalPrice.toFixed(2)}
                </span>
              </div>
            </div>

            <Button type="submit" fullWidth loading={isSubmitting}>
              {isSubmitting ? "Invio in corso..." : "Conferma Ordine"}
            </Button>
          </form>
        </>
      )}
    </Modal>
  );
};
