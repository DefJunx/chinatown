"use client";

import React, { useId, useMemo, useRef } from "react";
import { Trash2 } from "lucide-react";
import type { Order, ConsolidatedOrder } from "@/types";
import { Modal } from "./ui/Modal";
import { Button } from "./ui/Button";
import { formatPrice } from "@/lib/format-price";

interface OrderDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** The Consolidated Order shown. The parent keeps the last one seen while it is being changed. */
  consolidatedOrder: ConsolidatedOrder;
  allOrders: Order[];
  /** Orders whose Remove is in progress: a second click on them does nothing */
  removingIds: ReadonlySet<string>;
  /** Gets the Order and the ids of the Orders listed, in the order shown */
  onRemove: (order: Order, orderIds: string[]) => void;
  onDelete: (order: Order, orderIds: string[]) => void;
  /** Focus target on close when the opener has gone: the section heading behind the details */
  fallbackFocus: () => HTMLElement | null;
}

export const OrderDetailModal: React.FC<OrderDetailModalProps> = ({
  isOpen,
  onClose,
  consolidatedOrder,
  allOrders,
  removingIds,
  onRemove,
  onDelete,
  fallbackFocus,
}) => {
  const titleId = useId();
  const titleRef = useRef<HTMLHeadingElement>(null);

  // Filter orders by consolidated order IDs
  const individualOrders = useMemo(() => {
    if (!allOrders) return [];
    return allOrders.filter((order) =>
      consolidatedOrder.orderIds.includes(order.id)
    );
  }, [consolidatedOrder, allOrders]);
  const listedIds = individualOrders.map((order) => order.id);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="max-w-2xl"
      className="max-h-[90vh]"
      labelledBy={titleId}
      fallbackFocus={fallbackFocus}
    >
      <div className="p-6">
        <h3
          id={titleId}
          ref={titleRef}
          tabIndex={-1}
          data-focus-heading="detail"
          className="mb-1 font-display text-2xl uppercase tracking-wide text-neon-red neon-text neon-red-text outline-none"
        >
          Dettagli Ordine Consolidato
        </h3>
        <p className="mb-6 text-sm text-ink-muted">
          {individualOrders.length} ordine/i - Totale:{" "}
          {formatPrice(consolidatedOrder.totalPrice)}
        </p>

        {/* Scrollable content */}
        <div
          data-order-scope="detail"
          className="max-h-[60vh] space-y-4 overflow-y-auto pr-2"
        >
          {individualOrders.map((order) => (
            <div
              key={order.id}
              data-order-id={order.id}
              className="rounded-lg border border-border bg-surface-raised p-4"
            >
              {/* Customer Name as Heading with the Remove and Delete buttons */}
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-lg font-bold text-ink">
                  {order.customerName}
                </h4>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="min-h-[44px]"
                    data-action="remove"
                    aria-disabled={removingIds.has(order.id) || undefined}
                    aria-label={`Rimetti in attesa l'ordine di ${order.customerName}`}
                    onClick={() => {
                      if (!removingIds.has(order.id)) onRemove(order, listedIds);
                    }}
                  >
                    Rimetti in attesa
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    className="min-h-[44px]"
                    data-action="delete"
                    aria-label={`Elimina ordine di ${order.customerName}`}
                    onClick={() => onDelete(order, listedIds)}
                  >
                    <Trash2 size={18} aria-hidden="true" />
                    Elimina
                  </Button>
                </div>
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
                        {formatPrice(item.price * item.quantity)}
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
                    <span className="text-gold">
                      {formatPrice(order.totalPrice)}
                    </span>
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
