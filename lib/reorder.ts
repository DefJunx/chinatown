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
