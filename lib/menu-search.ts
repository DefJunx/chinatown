import type { MenuCategory } from "@/types";

/** Lower case with accents removed, so that "perche" finds "perché" and "bambu" finds "bambù". */
export function foldText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

/** Keeps the dishes whose name contains the query, grouped by category. Empty categories are dropped. */
export function searchMenu(
  categories: MenuCategory[],
  query: string
): MenuCategory[] {
  const needle = foldText(query.trim());
  return categories
    .map((category) => ({
      ...category,
      items: category.items.filter((item) =>
        foldText(item.name).includes(needle)
      ),
    }))
    .filter((category) => category.items.length > 0);
}
