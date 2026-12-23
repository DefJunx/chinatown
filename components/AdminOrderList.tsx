"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import { db } from "@/lib/instant";
import type { Order } from "@/types";
import { Copy, Eye, LogOut, MessageCircle, CheckCircle2, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { markOrderPaid, deleteOrder, removeOrder, isToday, NOT_TODAY_REFUSAL } from "@/lib/orders";
import { captureRow, useRowFocus, type RowFocusTarget } from "@/lib/use-row-focus";
import { ConfirmDialog } from "./ConfirmDialog";
import { OrderDetailModal } from "./OrderDetailModal";
import { Button } from "./ui/Button";
import { Badge } from "./ui/Badge";
import { formatPrice } from "@/lib/format-price";

/** Where a row's control was: the dashboard's pending list, or the details of a Consolidated Order. */
type FocusScope = "pending" | "detail";

/** The Order the delete dialog is about. Kept as a snapshot, so the dialog survives the row going. */
interface DeleteTarget {
  orderId: string;
  customerName: string;
  totalPrice: number;
  /** Paid means the Order has left "pending" */
  paid: boolean;
  /** The Elimina control it was opened from, and the Orders either side of it */
  captured: RowFocusTarget;
}

const isPaid = (order: Order) => order.status !== "pending";

const deleteMessage = (target: DeleteTarget) => {
  const amount = formatPrice(target.totalPrice);
  const base = `Stai per eliminare l'ordine di ${target.customerName} da ${amount}. Non potrai recuperarlo.`;
  return target.paid
    ? `${base} Ricordati di restituire ${amount} a ${target.customerName}. Se hai già inviato la lista al ristorante, avvisali.`
    : base;
};

export const AdminOrderList: React.FC = () => {
  const router = useRouter();
  const { user } = db.useAuth();
  const { isLoading, error, data } = db.useQuery({
    orders: {},
    consolidatedOrders: {}
  });
  const [isMounted, setIsMounted] = useState(false);
  const [copiedConsolidatedId, setCopiedConsolidatedId] = useState<string | null>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showOrderDetailModal, setShowOrderDetailModal] = useState(false);
  const [selectedConsolidatedOrder, setSelectedConsolidatedOrder] = useState<any | null>(null);
  // The delete dialog lives here, not in the details modal, so it survives the
  // Order's row or the whole Consolidated Order going while it is open
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [deleting, setDeleting] = useState(false);
  // Orders whose Remove is in progress. The ref blocks a second click before the state renders.
  const removingRef = useRef(new Set<string>());
  const [removingIds, setRemovingIds] = useState<ReadonlySet<string>>(() => new Set());

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const consolidatedHeading = () => document.getElementById("consolidated-orders-heading");

  // Focus once a row has gone: the next Order's control in its list, then the previous one's, then the heading
  const rowFocus = useRowFocus({
    controlFor: (orderId, key) => {
      const [scope, action] = key.split(":");
      return document.querySelector<HTMLElement>(
        `[data-order-scope="${scope}"] [data-order-id="${CSS.escape(orderId)}"] [data-action="${action}"]`
      );
    },
    headingFor: (key) => {
      if (key.startsWith("pending:")) return document.getElementById("pending-orders-heading");
      // The details' own heading only while they still list Orders; else the section heading behind them
      const listed = document.querySelector('[data-order-scope="detail"] [data-order-id]');
      return (listed ? document.querySelector<HTMLElement>('[data-focus-heading="detail"]') : null) ?? consolidatedHeading();
    },
    blocked: deleteOpen,
  });

  // The Consolidated Order the details show. It vanishes at once when its last Order is
  // Deleted or Removed, and comes back if the write fails, so the last one seen is kept.
  const liveDetail = (data?.consolidatedOrders ?? []).find(
    (co) => co.id === selectedConsolidatedOrder?.id
  );
  useEffect(() => {
    if (liveDetail && liveDetail !== selectedConsolidatedOrder) setSelectedConsolidatedOrder(liveDetail);
  }, [liveDetail, selectedConsolidatedOrder]);

  // The details stay open while a Delete or Remove is in progress, whatever it does to the Consolidated Order
  const detailBusy = deleting || removingIds.size > 0;

  // The details modal closes when its Consolidated Order has gone, however that happened
  useEffect(() => {
    if (data && showOrderDetailModal && selectedConsolidatedOrder && !liveDetail && !detailBusy) {
      setShowOrderDetailModal(false);
      setSelectedConsolidatedOrder(null);
    }
  }, [data, showOrderDetailModal, selectedConsolidatedOrder, liveDetail, detailBusy]);

  // Group orders by status and filter for today only
  const ordersByStatus = useMemo(() => {
    const orders = (data?.orders || []) as Order[];
    const consolidatedOrders = (data?.consolidatedOrders || []) as any[];

    // Filter only today's orders
    const todayOrders = orders.filter((o) => isToday(o.createdAt));
    const todayConsolidated = consolidatedOrders.filter((o) => isToday(o.createdAt));

    return {
      pending: todayOrders.filter((o) => o.status === "pending"),
      individualConsolidated: todayOrders.filter((o) => o.status === "consolidated"),
      consolidated: todayConsolidated,
    };
  }, [data?.orders, data?.consolidatedOrders]);

  const handleMarkAsPaid = async (order: Order) => {
    try {
      // Reads the current records, so a deleted or already paid Order is not written again
      const result = await markOrderPaid(db, order.id, user?.id || "unknown");

      if (result.status === "missing") {
        toast.error("Quest'ordine non esiste più.");
      } else if (result.status === "already-paid") {
        toast.error("Quest'ordine è già stato pagato.");
      } else if (result.addedToExisting) {
        toast.success("Ordine aggiunto all'ordine consolidato!");
      } else {
        toast.success("Ordine marcato come pagato e aggiunto a un nuovo ordine consolidato!");
      }
    } catch (err) {
      console.error("Failed to mark order as paid:", err);
      toast.error("Impossibile marcare l'ordine come pagato. Riprova.");
    }
  };

  const handleCopyConsolidatedOrder = (consolidatedOrder: any) => {
    const itemsArray = Object.entries(consolidatedOrder.items).map(([id, item]: [string, any]) => ({
      id,
      name: item.name,
      quantity: item.quantity,
      price: item.price,
    }));

    let text = itemsArray
      .map((item) => `${item.quantity}x ${item.name}`)
      .join("\n");

    // Add forks and chopsticks if present
    const utensils: string[] = [];
    if (consolidatedOrder.forks && consolidatedOrder.forks > 0) {
      utensils.push(`Forchette: ${consolidatedOrder.forks}`);
    }
    if (consolidatedOrder.chopsticks && consolidatedOrder.chopsticks > 0) {
      utensils.push(`Bacchette: ${consolidatedOrder.chopsticks}`);
    }
    if (utensils.length > 0) {
      text += "\n\n" + utensils.join("\n");
    }

    navigator.clipboard.writeText(text);
    setCopiedConsolidatedId(consolidatedOrder.id);
    setTimeout(() => setCopiedConsolidatedId(null), 3000);
  };

  const handleWhatsAppConsolidatedOrder = (consolidatedOrder: any) => {
    const itemsArray = Object.entries(consolidatedOrder.items).map(([id, item]: [string, any]) => ({
      id,
      name: item.name,
      quantity: item.quantity,
      price: item.price,
    }));

    const orderText = itemsArray
      .map((item) => `${item.quantity}x ${item.name}`)
      .join("\n");

    // Add forks and chopsticks if present
    const utensils: string[] = [];
    if (consolidatedOrder.forks && consolidatedOrder.forks > 0) {
      utensils.push(`Forchette: ${consolidatedOrder.forks}`);
    }
    if (consolidatedOrder.chopsticks && consolidatedOrder.chopsticks > 0) {
      utensils.push(`Bacchette: ${consolidatedOrder.chopsticks}`);
    }
    const utensilsText = utensils.length > 0 ? `\n\n*Posate:*\n${utensils.join("\n")}` : "";

    const message = `*Ordine Consolidato*\n${consolidatedOrder.orderIds.length} ordini\nTotale: ${formatPrice(consolidatedOrder.totalPrice)}\n\n*Piatti:*\n${orderText}${utensilsText}`;

    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank");
  };

  const handleClearAllOrders = () => {
    setShowConfirmDialog(true);
  };

  const confirmClearAllOrders = async () => {
    try {
      const allOrders = (data?.orders || []) as Order[];
      const allConsolidatedOrders = (data?.consolidatedOrders || []) as any[];

      // Create delete transactions for all orders and consolidated orders
      const deleteTransactions = [
        ...allOrders.map((order) => db.tx.orders[order.id].delete()),
        ...allConsolidatedOrders.map((consolidatedOrder) =>
          db.tx.consolidatedOrders[consolidatedOrder.id].delete()
        ),
      ];

      if (deleteTransactions.length === 0) {
        toast.info("Nessun ordine da eliminare.");
        return;
      }

      await db.transact(deleteTransactions);
      toast.success(`Eliminati con successo ${allOrders.length} ordini e ${allConsolidatedOrders.length} ordini consolidati.`);
    } catch (err) {
      console.error("Failed to clear orders:", err);
      toast.error("Impossibile eliminare gli ordini. Riprova.");
    }
  };

  const handleLogout = async () => {
    await db.auth.signOut();
    router.push("/admin/login");
  };

  const handleShowOrderDetails = (consolidatedOrder: any) => {
    setSelectedConsolidatedOrder(consolidatedOrder);
    setShowOrderDetailModal(true);
  };

  const handleCloseOrderDetailModal = () => {
    setShowOrderDetailModal(false);
    setSelectedConsolidatedOrder(null);
  };

  // orderIds: the Orders the list shows, in order, for the neighbours focus can move to
  const openDelete = (order: Order, scope: FocusScope, orderIds: string[]) => {
    setDeleteTarget({
      orderId: order.id,
      customerName: order.customerName,
      totalPrice: order.totalPrice,
      paid: isPaid(order),
      captured: captureRow(order.id, orderIds, `${scope}:delete`),
    });
    setDeleteOpen(true);
  };

  const closeDelete = (target: DeleteTarget) => {
    rowFocus.expect(target.captured);
    setDeleteOpen(false);
  };

  const confirmDelete = async () => {
    const target = deleteTarget;
    if (!target) return;
    setDeleting(true);
    try {
      // Checks and erases from one read. Refuses when the paid status is no
      // longer what the dialog showed, so the reminders can be updated first.
      const result = await deleteOrder(
        db,
        target.orderId,
        (current) => isToday(current.createdAt) && isPaid(current) === target.paid,
      );

      if (result.status === "refused") {
        if (!isToday(result.order.createdAt)) {
          toast.error(NOT_TODAY_REFUSAL);
          closeDelete(target);
          return;
        }
        // Paid status changed while the dialog was open: show the new reminders, erase nothing
        setDeleteTarget({
          ...target,
          customerName: result.order.customerName,
          totalPrice: result.order.totalPrice,
          paid: isPaid(result.order),
        });
        return;
      }

      // "missing" means it was already gone: treated as Deleted
      toast.success("Ordine eliminato.");
      closeDelete(target);
    } catch (err) {
      console.error("Failed to delete order:", err);
      toast.error("Impossibile eliminare l'ordine. Riprova.");
    } finally {
      setDeleting(false);
    }
  };

  const handleRemoveOrder = async (order: Order, orderIds: string[]) => {
    // A second click while this Remove is in progress does nothing
    if (removingRef.current.has(order.id)) return;
    // Neighbours are taken now, before the row moves
    const captured = captureRow(order.id, orderIds, "detail:remove");
    removingRef.current.add(order.id);
    setRemovingIds(new Set(removingRef.current));

    try {
      // Reads the current records, then writes both in one transaction
      const result = await removeOrder(db, order.id);
      if (result.status === "missing") {
        toast.error("Quest'ordine non esiste più.");
      } else {
        toast.success("Ordine rimosso dall'ordine consolidato");
      }
      rowFocus.expect(captured);
    } catch (error) {
      console.error("Failed to remove order from consolidated order:", error);
      toast.error("Impossibile rimuovere l'ordine. Riprova.");
    } finally {
      removingRef.current.delete(order.id);
      setRemovingIds(new Set(removingRef.current));
    }
  };

  if (!isMounted || isLoading) {
    return <div className="py-8 text-center text-ink-muted animate-pulse">Caricamento ordini...</div>;
  }

  if (error) {
    return (
      <div className="rounded-md border border-neon-red/40 bg-neon-red/10 px-4 py-3 text-neon-red">
        Errore durante il caricamento degli ordini: {error.message}
      </div>
    );
  }

  const pendingIds = ordersByStatus.pending.map((order) => order.id);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 animate-fade-in-up sm:flex-row sm:items-center sm:justify-between">
        <h2 className="font-display text-2xl uppercase tracking-wide text-ink">Gestione Ordini</h2>
        <div className="flex gap-2">
          <Button variant="danger" onClick={handleClearAllOrders}>
            <Trash2 size={18} />
            Elimina Tutti gli Ordini
          </Button>
          <Button variant="ghost" onClick={handleLogout}>
            <LogOut size={18} />
            Esci
          </Button>
        </div>
      </div>

      {/* Pending Orders */}
      <div>
        <h3
          id="pending-orders-heading"
          tabIndex={-1}
          className="mb-4 flex items-center gap-2 font-display text-xl uppercase tracking-wide text-ink outline-none"
        >
          <Badge variant="gold">{ordersByStatus.pending.length}</Badge>
          Ordini di Oggi
        </h3>
        {ordersByStatus.pending.length === 0 ? (
          <p className="rounded-lg border border-border bg-surface py-8 text-center text-ink-muted">
            Nessun ordine oggi
          </p>
        ) : (
          <div className="space-y-4" data-order-scope="pending">
            {ordersByStatus.pending.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                onMarkAsPaid={handleMarkAsPaid}
                onDelete={(row) => openDelete(row, "pending", pendingIds)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Consolidated Orders */}
      <div>
        <h3
          id="consolidated-orders-heading"
          tabIndex={-1}
          className="mb-4 flex items-center gap-2 font-display text-xl uppercase tracking-wide text-ink outline-none"
        >
          <Badge variant="jade">{ordersByStatus.consolidated.length}</Badge>
          Ordini Consolidati (Oggi)
        </h3>
        {ordersByStatus.consolidated.length === 0 ? (
          <p className="rounded-lg border border-border bg-surface py-8 text-center text-ink-muted">
            Nessun ordine consolidato oggi
          </p>
        ) : (
          <div className="space-y-4">
            {ordersByStatus.consolidated.map((consolidatedOrder: any) => (
              <ConsolidatedOrderCard
                key={consolidatedOrder.id}
                consolidatedOrder={consolidatedOrder}
                onCopy={handleCopyConsolidatedOrder}
                onWhatsApp={handleWhatsAppConsolidatedOrder}
                onDetail={handleShowOrderDetails}
                isCopied={copiedConsolidatedId === consolidatedOrder.id}
              />
            ))}
          </div>
        )}
      </div>

      {/* Confirm Dialog */}
      <ConfirmDialog
        isOpen={showConfirmDialog}
        onClose={() => setShowConfirmDialog(false)}
        onConfirm={confirmClearAllOrders}
        title="Eliminare Tutti gli Ordini?"
        message="Sei sicuro di voler eliminare TUTTI gli ordini e gli ordini consolidati? Questa azione non può essere annullata!"
        confirmText="Elimina Tutti"
        cancelText="Annulla"
        variant="danger"
      />

      {/* Delete one Order. Rendered here, not in the details modal, so it outlives the row. */}
      <ConfirmDialog
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Eliminare l'ordine?"
        message={deleteTarget ? deleteMessage(deleteTarget) : ""}
        confirmText="Elimina"
        cancelText="Annulla"
        variant="danger"
        pending={deleting}
        closeOnConfirm={false}
        fallbackFocus={() => (deleteTarget ? rowFocus.fallback(deleteTarget.captured) : null)}
      />

      {/* Order Detail Modal */}
      {selectedConsolidatedOrder && (
        <OrderDetailModal
          isOpen={showOrderDetailModal}
          onClose={handleCloseOrderDetailModal}
          consolidatedOrder={selectedConsolidatedOrder}
          allOrders={(data?.orders || []) as Order[]}
          removingIds={removingIds}
          onRemove={handleRemoveOrder}
          onDelete={(order, orderIds) => openDelete(order, "detail", orderIds)}
          fallbackFocus={consolidatedHeading}
        />
      )}
    </div>
  );
};

interface OrderCardProps {
  order: Order;
  onMarkAsPaid: (order: Order) => void;
  onDelete: (order: Order) => void;
}

const OrderCard: React.FC<OrderCardProps> = ({
  order,
  onMarkAsPaid,
  onDelete,
}) => {
  return (
    <div
      data-order-id={order.id}
      className="rounded-xl border border-border bg-surface transition-all animate-fade-in-up hover:border-neon-red/50 hover:shadow-neon-red"
    >
      <div className="p-4">
        <div className="mb-3 flex items-start justify-between">
          <div className="flex-1">
            <h4 className="text-lg font-bold text-ink">
              {order.customerName}
            </h4>
            <p className="text-ink-muted">{order.customerPhone}</p>
            <p className="text-sm text-ink-muted/70">
              {new Date(order.createdAt).toLocaleString('en-GB', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
                hour12: false
              })}
            </p>
          </div>
          <span className="font-display text-xl text-gold">
            {formatPrice(order.totalPrice)}
          </span>
        </div>

        <div className="mb-3 rounded-lg border border-border bg-surface-raised p-3">
          <h5 className="mb-2 font-semibold uppercase tracking-wide text-ink-muted">Piatti:</h5>
          <ul className="space-y-1">
            {order.items.map((item) => (
              <li key={item.id} className="flex justify-between text-ink">
                <span>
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
              <h5 className="mb-1 text-sm font-semibold text-ink-muted">Posate:</h5>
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
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Button variant="jade" fullWidth onClick={() => onMarkAsPaid(order)}>
            <CheckCircle2 size={18} />
            Segna come Pagato
          </Button>
          <Button
            variant="danger"
            className="min-h-[44px] sm:w-auto"
            data-action="delete"
            aria-label={`Elimina ordine di ${order.customerName}`}
            onClick={() => onDelete(order)}
          >
            <Trash2 size={18} aria-hidden="true" />
            Elimina
          </Button>
        </div>
      </div>
    </div>
  );
};

interface ConsolidatedOrderCardProps {
  consolidatedOrder: any;
  onCopy: (consolidatedOrder: any) => void;
  onWhatsApp: (consolidatedOrder: any) => void;
  onDetail: (consolidatedOrder: any) => void;
  isCopied: boolean;
}

const ConsolidatedOrderCard: React.FC<ConsolidatedOrderCardProps> = ({
  consolidatedOrder,
  onCopy,
  onWhatsApp,
  onDetail,
  isCopied,
}) => {
  const itemsArray = Object.entries(consolidatedOrder.items).map(([id, item]: [string, any]) => ({
    id,
    name: item.name,
    quantity: item.quantity,
    price: item.price,
  }));

  return (
    <div className="rounded-xl border border-jade/40 bg-surface shadow-neon-jade transition-all animate-fade-in-up hover:border-jade/70">
      <div className="p-4">
        <div className="mb-3 flex items-start justify-between">
          <div className="flex-1">
            <h4 className="text-lg font-bold text-jade">
              Ordine Consolidato ({consolidatedOrder.orderIds.length} ordini)
            </h4>
            <p className="text-sm text-ink-muted/70">
              {new Date(consolidatedOrder.createdAt).toLocaleString('en-GB', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
                hour12: false
              })}
            </p>
          </div>
          <span className="font-display text-xl text-gold">
            {formatPrice(consolidatedOrder.totalPrice)}
          </span>
        </div>

        <div className="mb-3 rounded-lg border border-border bg-surface-raised p-3">
          <h5 className="mb-2 font-semibold uppercase tracking-wide text-ink-muted">Piatti Aggregati:</h5>
          <ul className="space-y-1">
            {itemsArray.map((item) => (
              <li key={item.id} className="flex justify-between text-ink">
                <span>
                  {item.quantity}x {item.name}
                </span>
                <span className="font-medium text-gold">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
          {((consolidatedOrder.forks ?? 0) > 0) || ((consolidatedOrder.chopsticks ?? 0) > 0) ? (
            <div className="mt-3 border-t border-border pt-2">
              <h5 className="mb-1 text-sm font-semibold text-ink-muted">Posate:</h5>
              <ul className="space-y-1 text-sm text-ink-muted">
                {(consolidatedOrder.forks ?? 0) > 0 && (
                  <li>Forchette: {consolidatedOrder.forks}</li>
                )}
                {(consolidatedOrder.chopsticks ?? 0) > 0 && (
                  <li>Bacchette: {consolidatedOrder.chopsticks}</li>
                )}
              </ul>
            </div>
          ) : null}
        </div>

        {/* On phones WhatsApp takes its own row: three buttons do not fit side by side */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <Button variant="jade" fullWidth onClick={() => onDetail(consolidatedOrder)}>
            <Eye size={18} />
            Dettagli
          </Button>
          <button
            onClick={() => onCopy(consolidatedOrder)}
            className={`flex flex-1 items-center justify-center gap-2 rounded-md border py-2 text-sm font-semibold uppercase tracking-wide transition-all hover:scale-105 active:scale-95 ${
              isCopied
                ? "border-jade/60 bg-jade/15 text-jade animate-success-bounce"
                : "border-border bg-surface-raised text-ink hover:border-neon-red/40"
            }`}
          >
            <Copy size={18} />
            {isCopied ? "Copiato!" : "Copia"}
          </button>
          <Button
            variant="gold"
            fullWidth
            className="col-span-2 sm:col-span-1"
            onClick={() => onWhatsApp(consolidatedOrder)}
          >
            <MessageCircle size={18} />
            WhatsApp
          </Button>
        </div>
      </div>
    </div>
  );
};
