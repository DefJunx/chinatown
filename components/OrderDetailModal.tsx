"use client";

import React, { useMemo } from "react";
import { Trash2 } from "lucide-react";
import { db } from "@/lib/instant";
import { toast } from "sonner";
import type { Order, ConsolidatedOrder } from "@/types";
import { Modal } from "./ui/Modal";
import { Button } from "./ui/Button";

interface OrderDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  consolidatedOrderId: string;
  allConsolidatedOrders: ConsolidatedOrder[];
  allOrders: Order[];
}

export const OrderDetailModal: React.FC<OrderDetailModalProps> = ({
  isOpen,
  onClose,
  consolidatedOrderId,
  allConsolidatedOrders,
  allOrders,
}) => {
  // Find consolidated order from real-time data
  const consolidatedOrder = useMemo(() => {
    return allConsolidatedOrders.find((co) => co.id === consolidatedOrderId);
  }, [allConsolidatedOrders, consolidatedOrderId]);

  // Filter orders by consolidated order IDs
  const individualOrders = useMemo(() => {
    if (!consolidatedOrder || !allOrders) return [];
    return allOrders.filter((order) =>
      consolidatedOrder.orderIds.includes(order.id)
    );
  }, [consolidatedOrder, allOrders]);

  const handleRemoveOrder = async (order: Order) => {
    if (!consolidatedOrder) return;

    try {
      // Remove order ID from consolidated order
      const updatedOrderIds = consolidatedOrder.orderIds.filter(
        (id) => id !== order.id
      );

      // Subtract order's items from consolidated order items
      const updatedItems = { ...consolidatedOrder.items };
      order.items.forEach((item) => {
        if (updatedItems[item.id]) {
          updatedItems[item.id].quantity -= item.quantity;
          // Remove item if quantity reaches 0 or below
          if (updatedItems[item.id].quantity <= 0) {
            delete updatedItems[item.id];
          }
        }
      });

      // Subtract order total price
      const updatedTotalPrice = consolidatedOrder.totalPrice - order.totalPrice;

      // Subtract forks and chopsticks
      const updatedForks = Math.max(0, (consolidatedOrder.forks || 0) - (order.forks || 0));
      const updatedChopsticks = Math.max(0, (consolidatedOrder.chopsticks || 0) - (order.chopsticks || 0));

      // Prepare transactions
      const transactions = [];

      // If consolidated order becomes empty, delete it
      if (updatedOrderIds.length === 0) {
        transactions.push(
          db.tx.consolidatedOrders[consolidatedOrder.id].delete()
        );
      } else {
        // Update consolidated order
        transactions.push(
          db.tx.consolidatedOrders[consolidatedOrder.id].update({
            orderIds: updatedOrderIds,
            items: updatedItems,
            totalPrice: updatedTotalPrice,
            forks: updatedForks,
            chopsticks: updatedChopsticks,
          })
        );
      }

      // Update order status back to pending
      transactions.push(
        db.tx.orders[order.id].update({ status: "pending" })
      );

      // Execute all transactions atomically
      await db.transact(transactions);

      toast.success("Ordine rimosso dall'ordine consolidato");

      // Close modal if consolidated order was deleted
      if (updatedOrderIds.length === 0) {
        onClose();
      }
    } catch (error) {
      console.error("Failed to remove order from consolidated order:", error);
      toast.error("Impossibile rimuovere l'ordine. Riprova.");
    }
  };

  if (!consolidatedOrder) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="max-w-2xl" className="max-h-[90vh]">
      <div className="p-6">
        <h3 className="mb-1 font-display text-2xl uppercase tracking-wide text-neon-red neon-text neon-red-text">
          Dettagli Ordine Consolidato
        </h3>
        <p className="mb-6 text-sm text-ink-muted">
          {individualOrders.length} ordine/i - Totale: €
          {consolidatedOrder.totalPrice.toFixed(2)}
        </p>

        {/* Scrollable content */}
        <div className="max-h-[60vh] space-y-4 overflow-y-auto pr-2">
          {individualOrders.map((order) => (
            <div
              key={order.id}
              className="rounded-lg border border-border bg-surface-raised p-4"
            >
              {/* Customer Name as Heading with Remove Button */}
              <div className="mb-2 flex items-center justify-between">
                <h4 className="text-lg font-bold text-ink">
                  {order.customerName}
                </h4>
                <button
                  onClick={() => handleRemoveOrder(order)}
                  className="rounded-md p-2 text-neon-red transition-all hover:scale-110 hover:bg-neon-red/10 active:scale-95"
                  aria-label="Rimuovi ordine"
                  title="Rimuovi ordine dall'ordine consolidato"
                >
                  <Trash2 size={18} />
                </button>
              </div>
              {order.customerPhone && (
                <p className="mb-3 text-sm text-ink-muted">
                  {order.customerPhone}
                </p>
              )}

              {/* Dishes List */}
              <div className="rounded bg-surface p-3">
                <ul className="space-y-2">
                  {order.items.map((item) => (
                    <li
                      key={item.id}
                      className="flex justify-between text-ink"
                    >
                      <span className="ml-2">
                        {item.quantity}x {item.name}
                      </span>
                      <span className="font-medium text-gold">
                        €{(item.price * item.quantity).toFixed(2)}
                      </span>
                    </li>
                  ))}
                </ul>
                {((order.forks ?? 0) > 0) || ((order.chopsticks ?? 0) > 0) ? (
                  <div className="mt-3 border-t border-border pt-2">
                    <h6 className="mb-1 text-sm font-semibold text-ink-muted">Posate:</h6>
                    <ul className="space-y-1 text-sm text-ink-muted">
                      {(order.forks ?? 0) > 0 && (
                        <li>Forchette: {order.forks}</li>
                      )}
                      {(order.chopsticks ?? 0) > 0 && (
                        <li>Bacchette: {order.chopsticks}</li>
                      )}
                    </ul>
                  </div>
                ) : null}
                <div className="mt-3 border-t border-border pt-2">
                  <div className="flex justify-between font-semibold text-ink">
                    <span>Totale Ordine:</span>
                    <span className="text-gold">€{order.totalPrice.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Close Button */}
        <div className="mt-6 flex justify-end">
          <Button variant="ghost" onClick={onClose}>
            Chiudi
          </Button>
        </div>
      </div>
    </Modal>
  );
};

