"use client";

import React, { useEffect, useRef, useState } from "react";
import { db, type SystemSettings } from "@/lib/instant";
import {
  ArrowLeft,
  Package,
  Clock,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import type { Order } from "@/types";
import { useCart } from "@/contexts/CartContext";
import { getAllItems } from "@/lib/menu-data";
import { planReorder } from "@/lib/reorder";
import { deleteOrder, isToday } from "@/lib/orders";
import { ConfirmDialog } from "@/components/ConfirmDialog";

export default function OrderHistoryPage() {
  const { user } = db.useAuth();
  const { data: ordersData, isLoading: ordersLoading } = db.useQuery(
    user ? { orders: { $: { where: { userId: user.id } } } } : null
  );
  const { data: settingsData } = db.useQuery({ systemSettings: {} });
  const { addItems, setIsCartOpen } = useCart();

  // The Order the dialog is about. Kept after it closes so the text survives the closing animation.
  const [deleteTarget, setDeleteTarget] = useState<Order | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  // Where focus goes once the Order it was on can no longer be deleted: the Orders after it, nearest first, then the ones before it
  const pendingFocus = useRef<{ orderId: string; candidates: string[] } | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const orders = (ordersData?.orders || []) as Order[];

  // Same default as the customer layout: ordering is open unless the admin closed it
  const allowOrdering =
    settingsData?.systemSettings && settingsData.systemSettings.length > 0
      ? ((settingsData.systemSettings[0] as SystemSettings).allowOrdering ??
        true)
      : true;

  // Adds the dishes of a past order at today's menu prices, then opens the cart
  const handleReorder = (order: Order) => {
    const { lines, skipped } = planReorder(order, getAllItems());
    if (lines.length === 0) {
      toast.error("Nessun piatto di questo ordine è più disponibile.");
      return;
    }
    addItems(lines);
    if (skipped.length > 0) {
      toast.warning(
        `Non più disponibili, non aggiunti: ${skipped.join(", ")}.`
      );
    }
    setIsCartOpen(true);
  };

  // Sort orders by date (newest first)
  const sortedOrders = [...orders].sort((a, b) => b.createdAt - a.createdAt);

  // Orders count as completed from the day after they were placed
  const startOfToday = new Date().setHours(0, 0, 0, 0);
  const getDisplayStatus = (order: Order): Order["status"] =>
    order.createdAt < startOfToday ? "completed" : order.status;

  // Own, unpaid and from today. The same rule is checked again on confirm, on fresh data.
  const canDelete = (order: Order) =>
    order.status === "pending" && isToday(order.createdAt) && order.userId === user?.id;

  // Once the Order is no longer deletable, focus moves to the nearest Order that still has an Elimina button, else the heading.
  // Runs after the dialog's own focus return, so it wins whichever of the dialog or the live update comes last.
  // No dependency list: it reads the list rebuilt on each render, and returns at once unless a delete is waiting.
  useEffect(() => {
    const pending = pendingFocus.current;
    if (!pending || isDeleteOpen) return;
    const stillDeletable = sortedOrders.some((o) => o.id === pending.orderId && canDelete(o));
    if (stillDeletable) return;
    pendingFocus.current = null;
    const nextId = pending.candidates.find((id) =>
      sortedOrders.some((o) => o.id === id && canDelete(o))
    );
    const target = nextId
      ? document.querySelector<HTMLElement>(`[data-delete-id="${nextId}"]`)
      : null;
    (target ?? headingRef.current)?.focus();
  });

  const openDelete = (order: Order) => {
    setDeleteTarget(order);
    setIsDeleteOpen(true);
  };

  const refusedReason = (order: Order) =>
    order.status !== "pending"
      ? "Quest'ordine è già stato pagato: chiedi a chi organizza l'ordine di eliminarlo."
      : "Quest'ordine non è più di oggi: non si può eliminare.";

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const orderId = deleteTarget.id;
    const index = sortedOrders.findIndex((o) => o.id === orderId);
    const candidates = [
      ...sortedOrders.slice(index + 1),
      ...sortedOrders.slice(0, Math.max(index, 0)).reverse(),
    ].map((o) => o.id);

    setIsDeleting(true);
    try {
      const result = await deleteOrder(db, orderId, canDelete);
      if (result.status === "refused") {
        toast.error(refusedReason(result.order));
      } else {
        // "missing" means another client already erased it: treated as Deleted
        toast.success("Ordine eliminato.");
      }
      pendingFocus.current = { orderId, candidates };
      setIsDeleteOpen(false);
    } catch {
      // The Order stays, and the dialog stays open so the colleague can retry
      toast.error("Impossibile eliminare l'ordine. Riprova.");
    } finally {
      setIsDeleting(false);
    }
  };

  const getStatusBadge = (status: Order["status"]) => {
    switch (status) {
      case "pending":
        return (
          <span className="inline-flex items-center gap-1 rounded-full border border-gold/40 bg-gold/15 px-3 py-1 text-sm font-medium uppercase tracking-wide text-gold">
            <Clock size={14} />
            In Attesa
          </span>
        );
      case "consolidated":
        return (
          <span className="inline-flex items-center gap-1 rounded-full border border-neon-red/40 bg-neon-red/15 px-3 py-1 text-sm font-medium uppercase tracking-wide text-neon-red">
            <Loader2 size={14} className="animate-spin" />
            In Elaborazione
          </span>
        );
      case "completed":
        return (
          <span className="inline-flex items-center gap-1 rounded-full border border-jade/40 bg-jade/15 px-3 py-1 text-sm font-medium uppercase tracking-wide text-jade">
            <CheckCircle2 size={14} />
            Completato
          </span>
        );
      default:
        return null;
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString("it-IT", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (ordersLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mb-4 inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-neon-red/30 border-t-neon-red"></div>
          <p className="uppercase tracking-widest text-ink-muted">Caricamento ordini...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-8">
        <Link
          href="/"
          className={`mb-4 inline-flex items-center gap-2 text-ink-muted transition-colors hover:text-neon-red focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon-red`}
        >
          <ArrowLeft size={20} />
          Torna al Menu
        </Link>
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="flex items-center gap-3 font-display text-3xl uppercase tracking-wide text-ink sm:text-4xl"
        >
          <Package className="text-neon-red" />
          I Tuoi Ordini
        </h1>
        <p className="mt-2 text-ink-muted">
          Visualizza lo storico dei tuoi ordini
        </p>
      </div>

      {sortedOrders.length === 0 ? (
        <div className="rounded-xl border border-border bg-surface p-12 text-center">
          <Package size={64} className="mx-auto mb-4 text-border" />
          <h2 className="mb-2 font-display text-xl uppercase tracking-wide text-ink">
            Nessun ordine ancora
          </h2>
          <p className="mb-6 text-pretty text-ink-muted">
            Non hai ancora effettuato nessun ordine.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-md border border-neon-red/60 bg-neon-red px-6 py-3 font-semibold uppercase tracking-wide text-bg transition-all hover:scale-105 hover:shadow-neon-red active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon-red"
          >
            Sfoglia il Menu
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {sortedOrders.map((order) => (
            <div
              key={order.id}
              className="rounded-xl border border-border bg-surface p-6 transition-all motion-safe:animate-fade-in-up hover:border-neon-red/50 hover:shadow-neon-red"
            >
              <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-ink-muted">
                    {formatDate(order.createdAt)}
                  </p>
                  <h2 className="font-medium text-ink">
                    Ordine per: {order.customerName}
                  </h2>
                </div>
                <div className="flex items-center gap-4">
                  {getStatusBadge(getDisplayStatus(order))}
                  <span className="font-display text-xl text-gold">
                    €{order.totalPrice.toFixed(2)}
                  </span>
                </div>
              </div>

              {getDisplayStatus(order) === "pending" && (
                <p className="mb-4 text-sm text-ink-muted">
                  Paga di persona l&apos;organizzatore: il tuo ordine entra
                  nell&apos;ordine di gruppo solo dopo il pagamento.
                </p>
              )}

              <div className="rounded-lg border border-border bg-surface-raised p-4">
                <h3 className="mb-2 font-semibold uppercase tracking-wide text-ink-muted">Piatti:</h3>
                <ul className="space-y-1">
                  {order.items.map((item, index) => (
                    <li
                      key={`${item.id}-${index}`}
                      className="flex justify-between text-ink"
                    >
                      <span>
                        {item.quantity}x {item.name}
                      </span>
                      <span className="font-medium text-gold">
                        €{(item.price * item.quantity).toFixed(2)}
                      </span>
                    </li>
                  ))}
                </ul>

                {((order.forks ?? 0) > 0 || (order.chopsticks ?? 0) > 0) && (
                  <div className="mt-3 border-t border-border pt-3">
                    <h4 className="mb-1 text-sm font-semibold text-ink-muted">
                      Posate:
                    </h4>
                    <ul className="space-y-1 text-sm text-ink-muted">
                      {(order.forks ?? 0) > 0 && (
                        <li>Forchette: {order.forks}</li>
                      )}
                      {(order.chopsticks ?? 0) > 0 && (
                        <li>Bacchette: {order.chopsticks}</li>
                      )}
                    </ul>
                  </div>
                )}
              </div>

              {(canDelete(order) || allowOrdering) && (
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                  {canDelete(order) && (
                    // Quieter than Ordina di nuovo: plain text, pushed to the other side of the row
                    <button
                      type="button"
                      data-delete-id={order.id}
                      onClick={() => openDelete(order)}
                      aria-label={`Elimina ordine del ${formatDate(order.createdAt)}`}
                      className="inline-flex min-h-11 items-center gap-2 rounded-md px-3 py-2 text-sm font-medium uppercase tracking-wide text-ink-muted transition-colors hover:text-neon-red focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon-red"
                    >
                      <Trash2 size={18} aria-hidden="true" />
                      Elimina
                    </button>
                  )}
                  {allowOrdering && (
                    <button
                      type="button"
                      onClick={() => handleReorder(order)}
                      aria-label={`Ordina di nuovo, ordine del ${formatDate(order.createdAt)}`}
                      className="ml-auto inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-md border border-neon-red/50 bg-transparent px-4 py-2 text-sm font-semibold uppercase tracking-wide text-neon-red transition-all duration-300 hover:bg-neon-red/10 hover:shadow-neon-red active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon-red"
                    >
                      <RotateCcw size={18} aria-hidden="true" />
                      Ordina di nuovo
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Eliminare l'ordine?"
        message={
          deleteTarget
            ? `Stai per eliminare il tuo ordine di oggi da €${deleteTarget.totalPrice.toFixed(2)}. Non potrai recuperarlo.`
            : ""
        }
        confirmText="Elimina"
        variant="danger"
        pending={isDeleting}
        closeOnConfirm={false}
      />
    </div>
  );
}

