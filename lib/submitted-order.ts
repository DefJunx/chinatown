export interface SubmittedOrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

/** Snapshot of an order taken at submit time, before the tray changes. */
export interface SubmittedOrder {
  items: SubmittedOrderItem[];
  totalPrice: number;
  forks: boolean;
  chopsticks: boolean;
}

export const cutleryLabel = ({
  forks,
  chopsticks,
}: Pick<SubmittedOrder, "forks" | "chopsticks">) => {
  if (forks && chopsticks) return "forchetta e bacchette";
  if (forks) return "forchetta";
  if (chopsticks) return "bacchette";
  return "nessuna";
};
