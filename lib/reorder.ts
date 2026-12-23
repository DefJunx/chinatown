import type { MenuItem, Order } from "@/types";

export interface ReorderPlan {
  /** Current menu entries with the quantities of the past order */
  lines: { item: MenuItem; quantity: number }[];
  /** Names of dishes from the past order that are no longer on the menu */
  skipped: string[];
}

/**
 * Matches each dish of a past order to the current menu by id. The menu entry
 * supplies name, price, image and category, so an old price is never reused.
 */
export function planReorder(
  order: Pick<Order, "items">,
  menu: MenuItem[]
): ReorderPlan {
  const byId = new Map(menu.map((item) => [item.id, item]));
  const lines: ReorderPlan["lines"] = [];
  const skipped = new Set<string>();

  for (const line of order.items) {
    if (line.quantity <= 0) continue;
    const item = byId.get(line.id);
    if (item) {
      lines.push({ item, quantity: line.quantity });
    } else {
      skipped.add(line.name);
    }
  }

  return { lines, skipped: Array.from(skipped) };
}

export interface UsualOrder extends ReorderPlan {
  /** The Order the usual is taken from */
  order: Order;
  /** Total at today's menu prices */
  total: number;
}

/**
 * The most recent of the given Orders, planned at today's menu prices, for the
 * "Il solito?" block. Null when there is no Order, or none of its dishes is
 * still on the menu.
 */
export function usualOrder(
  orders: Order[],
  menu: MenuItem[]
): UsualOrder | null {
  let latest: Order | undefined;
  for (const order of orders) {
    if (!latest || order.createdAt > latest.createdAt) latest = order;
  }
  if (!latest) return null;

  const plan = planReorder(latest, menu);
  if (plan.lines.length === 0) return null;

  const total = plan.lines.reduce(
    (sum, { item, quantity }) => sum + item.price * quantity,
    0
  );
  return {
    ...plan,
    order: latest,
    total: Math.round(total * 100) / 100,
  };
}
