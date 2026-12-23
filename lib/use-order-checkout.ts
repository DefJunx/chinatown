"use client";

import { useRef, useState, type FormEvent } from "react";
import { useCart } from "@/contexts/CartContext";
import { useUserProfile } from "@/contexts/UserProfileContext";
import { db, id } from "@/lib/instant";
import type { SubmittedOrder } from "@/lib/submitted-order";

export interface CheckoutValues {
  customerName: string;
  forks: boolean;
  chopsticks: boolean;
}

const NAME_REQUIRED_MESSAGE = "Inserisci il tuo nome per l'ordine.";
const SEND_FAILED_MESSAGE =
  "Ordine non inviato. I piatti sono ancora nel vassoio: riprova.";

/**
 * Name and cutlery for the tray checkout, plus the submit itself.
 *
 * Values come from the profile until the colleague edits them. Edits are kept
 * for the open cart and are never replaced by prefill or a profile refresh; a
 * successful order resets them so the next one is prefilled again.
 */
export function useOrderCheckout(
  onSubmitted: (order: SubmittedOrder) => void,
  /** Told the message whenever a send fails, so the failure is seen even when the tray is closed */
  onFailed?: (message: string) => void
) {
  const { items: trayItems, totalPrice, removeSentItems } = useCart();
  const { user, profile } = useUserProfile();
  const [edits, setEdits] = useState<Partial<CheckoutValues>>({});
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  // Synchronous guard: a second tap can arrive before React re-renders
  const sendingRef = useRef(false);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  const prefill: CheckoutValues = {
    customerName: profile
      ? `${profile.firstName} ${profile.lastName}`.trim()
      : "",
    forks: profile?.preferredCutlery === "forks",
    chopsticks: profile?.preferredCutlery === "chopsticks",
  };
  const values: CheckoutValues = { ...prefill, ...edits };

  const setCustomerName = (customerName: string) => {
    if (sendingRef.current) return;
    setEdits((current) => ({ ...current, customerName }));
    setNameError(null);
  };

  // Forks and chopsticks change together so the choice is never half-copied
  const setCutlery = (cutlery: "forks" | "chopsticks", checked: boolean) => {
    if (sendingRef.current) return;
    const forks = cutlery === "forks" ? checked : values.forks;
    const chopsticks = cutlery === "chopsticks" ? checked : values.chopsticks;
    setEdits((current) => ({ ...current, forks, chopsticks }));
  };

  const submit = async (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    if (sendingRef.current) return;

    const customerName = values.customerName.trim();
    if (!customerName) {
      setNameError(NAME_REQUIRED_MESSAGE);
      nameInputRef.current?.focus();
      nameInputRef.current?.scrollIntoView({ block: "center" });
      return;
    }

    // Dishes held at zero are not part of the order
    const items = trayItems.filter((item) => item.quantity > 0);
    if (items.length === 0) return;

    sendingRef.current = true;
    setIsSending(true);
    setSendError(null);

    try {
      const { forks, chopsticks } = values;
      const submittedItems = items.map((item) => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        category: item.category,
      }));

      // Snapshot what is being sent before the cart changes
      const submitted: SubmittedOrder = {
        items: submittedItems.map((item) => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
        })),
        totalPrice,
        forks,
        chopsticks,
      };

      const orderData: Record<string, unknown> = {
        customerName,
        items: submittedItems,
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

      removeSentItems(submittedItems);
      setEdits({});
      onSubmitted(submitted);
    } catch (error) {
      console.error("Failed to submit order:", error);
      setSendError(SEND_FAILED_MESSAGE);
      onFailed?.(SEND_FAILED_MESSAGE);
    } finally {
      sendingRef.current = false;
      setIsSending(false);
    }
  };

  return {
    values,
    setCustomerName,
    setCutlery,
    nameError,
    nameInputRef,
    sendError,
    isSending,
    submit,
  };
}
