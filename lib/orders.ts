import { id } from "@instantdb/react";
import type { ConsolidatedOrder, Order } from "@/types";
// Type-only: the pure functions never load InstantDB at runtime, so they can be
// tested on their own. The database functions take `db` as their first argument.
import type { db as InstantDb } from "@/lib/instant";

type Db = typeof InstantDb;

/** The fields of a Consolidated Order that Orders change. */
export type ConsolidatedValues = Pick<
  ConsolidatedOrder,
  "orderIds" | "items" | "totalPrice" | "forks" | "chopsticks"
>;

/** The fields of an Order that count towards a Consolidated Order. */
type OrderLines = Pick<Order, "id" | "items" | "totalPrice" | "forks" | "chopsticks">;

/** Shown when an Order from an earlier day is asked to be Deleted. */
export const NOT_TODAY_REFUSAL = "Quest'ordine non è più di oggi: non si può eliminare.";

const roundCents = (value: number) => Math.round(value * 100) / 100;
const nonNegative = (value: number) => Math.max(0, value);

/** Copies each dish line, so that changing the copy leaves the records as they were. */
function copyItems(items: ConsolidatedValues["items"] | undefined): ConsolidatedValues["items"] {
  const copy: ConsolidatedValues["items"] = {};
  for (const [itemId, item] of Object.entries(items ?? {})) {
    copy[itemId] = { ...item };
  }
  return copy;
}

/** True when the timestamp falls on the same local calendar day as `now`. */
export function isToday(timestamp: number, now: Date = new Date()): boolean {
  const date = new Date(timestamp);
  return (
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear()
  );
}

/**
 * Takes an Order out of a Consolidated Order and returns the new values, or
 * null when no Orders are left. Inputs are not changed: items are copied.
 */
export function subtractOrder(
  consolidated: ConsolidatedValues,
  order: OrderLines,
): ConsolidatedValues | null {
  const orderIds = consolidated.orderIds.filter((orderId) => orderId !== order.id);
  if (orderIds.length === 0) return null;

  const items = copyItems(consolidated.items);
  for (const line of order.items) {
    const current = items[line.id];
    if (!current) continue;
    current.quantity -= line.quantity;
    // A dish that reaches zero leaves the list
    if (current.quantity <= 0) delete items[line.id];
  }

  return {
    orderIds,
    items,
    totalPrice: roundCents(nonNegative(consolidated.totalPrice - order.totalPrice)),
    forks: nonNegative((consolidated.forks ?? 0) - (order.forks ?? 0)),
    chopsticks: nonNegative((consolidated.chopsticks ?? 0) - (order.chopsticks ?? 0)),
  };
}

/**
 * Adds an Order to a Consolidated Order, or starts one when `consolidated` is
 * null. Inputs are not changed: items are copied.
 */
export function addOrder(
  consolidated: ConsolidatedValues | null,
  order: OrderLines,
): ConsolidatedValues {
  const items = copyItems(consolidated?.items);
  for (const line of order.items) {
    const current = items[line.id];
    if (current) {
      current.quantity += line.quantity;
    } else {
      items[line.id] = { name: line.name, quantity: line.quantity, price: line.price };
    }
  }

  return {
    orderIds: [...(consolidated?.orderIds ?? []), order.id],
    items,
    totalPrice: roundCents((consolidated?.totalPrice ?? 0) + order.totalPrice),
    forks: (consolidated?.forks ?? 0) + (order.forks ?? 0),
    chopsticks: (consolidated?.chopsticks ?? 0) + (order.chopsticks ?? 0),
  };
}

/** Writes new Consolidated Order values, or erases the Consolidated Order when `values` is null. */
function writeConsolidated(db: Db, consolidatedId: string, values: ConsolidatedValues | null) {
  return values === null
    ? db.tx.consolidatedOrders[consolidatedId].delete()
    : db.tx.consolidatedOrders[consolidatedId].update(values);
}

/**
 * Reads the Order, and every Consolidated Order, from the server in one query.
 * `order` is undefined when it does not exist.
 */
async function readOrders(
  db: Db,
  orderId: string,
): Promise<{ order: Order | undefined; consolidatedOrders: ConsolidatedOrder[] }> {
  const { data } = await db.queryOnce({
    orders: { $: { where: { id: orderId } } },
    consolidatedOrders: {},
  });
  const order = ((data?.orders ?? []) as Order[]).find((o) => o.id === orderId);
  const consolidatedOrders = (data?.consolidatedOrders ?? []) as ConsolidatedOrder[];
  return { order, consolidatedOrders };
}

/**
 * Reads the Order and the Consolidated Order that contains it, from the
 * server. Either is undefined when it does not exist.
 */
export async function loadOrderState(
  db: Db,
  orderId: string,
): Promise<{ order: Order | undefined; consolidated: ConsolidatedOrder | undefined }> {
  const { order, consolidatedOrders } = await readOrders(db, orderId);
  const consolidated = consolidatedOrders.find((co) => co.orderIds.includes(orderId));
  return { order, consolidated };
}

export type DeleteResult =
  | { status: "deleted" }
  | { status: "missing" }
  | { status: "refused"; order: Order };

/**
 * Erases an Order for good, and takes it out of its Consolidated Order in the
 * same transaction. Writes nothing when the Order is gone ("missing") or when
 * `canDelete` rejects the current record ("refused"). The check uses the same
 * read as the write, so callers must not check a separate read instead.
 */
export async function deleteOrder(
  db: Db,
  orderId: string,
  canDelete: (order: Order) => boolean,
): Promise<DeleteResult> {
  const { order, consolidated } = await loadOrderState(db, orderId);
  if (!order) return { status: "missing" };
  if (!canDelete(order)) return { status: "refused", order };

  const transactions = [];
  if (consolidated) {
    transactions.push(writeConsolidated(db, consolidated.id, subtractOrder(consolidated, order)));
  }
  transactions.push(db.tx.orders[orderId].delete());
  await db.transact(transactions);
  return { status: "deleted" };
}

export type RemoveResult =
  | { status: "removed"; consolidatedDeleted: boolean }
  | { status: "missing" };

/**
 * Takes a paid Order out of its Consolidated Order and sets it back to
 * pending. The Order itself stays. Returns "missing" without writing when the
 * Order is gone.
 */
export async function removeOrder(db: Db, orderId: string): Promise<RemoveResult> {
  const { order, consolidated } = await loadOrderState(db, orderId);
  if (!order) return { status: "missing" };

  const transactions = [];
  let consolidatedDeleted = false;
  if (consolidated) {
    const values = subtractOrder(consolidated, order);
    consolidatedDeleted = values === null;
    transactions.push(writeConsolidated(db, consolidated.id, values));
  }
  transactions.push(db.tx.orders[orderId].update({ status: "pending" }));
  await db.transact(transactions);
  return { status: "removed", consolidatedDeleted };
}

export type MarkPaidResult =
  | { status: "paid"; addedToExisting: boolean }
  | { status: "already-paid" }
  | { status: "missing" };

/**
 * Marks a pending Order as paid and adds it to today's pending Consolidated
 * Order, or starts a new one. Works from the current records, and returns
 * "missing" or "already-paid" without writing when that does not hold.
 */
export async function markOrderPaid(
  db: Db,
  orderId: string,
  adminId: string,
): Promise<MarkPaidResult> {
  const { order, consolidatedOrders } = await readOrders(db, orderId);
  if (!order) return { status: "missing" };
  if (order.status !== "pending") return { status: "already-paid" };

  const openToday = consolidatedOrders
    .filter((co) => isToday(co.createdAt) && co.status === "pending")
    .sort((a, b) => b.createdAt - a.createdAt);
  const target = openToday[0];

  if (target) {
    const values = addOrder(target, order);
    await db.transact([
      db.tx.consolidatedOrders[target.id].update(values),
      db.tx.orders[orderId].update({ status: "consolidated" }),
    ]);
    return { status: "paid", addedToExisting: true };
  }

  const values = addOrder(null, order);
  await db.transact([
    db.tx.consolidatedOrders[id()].update({
      ...values,
      status: "pending",
      createdAt: Date.now(),
      adminId,
    }),
    db.tx.orders[orderId].update({ status: "consolidated" }),
  ]);
  return { status: "paid", addedToExisting: false };
}
