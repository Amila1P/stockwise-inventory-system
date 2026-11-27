import { LOW_STOCK_THRESHOLD, type Item } from "./inventory";

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "name-asc", label: "Name (A to Z)" },
  { value: "name-desc", label: "Name (Z to A)" },
  { value: "qty-asc", label: "Quantity (low to high)" },
  { value: "qty-desc", label: "Quantity (high to low)" },
  { value: "price-asc", label: "Price (low to high)" },
  { value: "price-desc", label: "Price (high to low)" },
] as const;

export type InventoryQuery = {
  q: string;
  category: string;
  stock: "all" | "low";
  sort: string;
};

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

export function parseQuery(
  params: Record<string, string | string[] | undefined>
): InventoryQuery {
  const sort = first(params.sort);
  return {
    q: first(params.q).trim().slice(0, 100),
    category: first(params.category).trim(),
    stock: first(params.stock) === "low" ? "low" : "all",
    sort: SORT_OPTIONS.some((o) => o.value === sort) ? sort : "newest",
  };
}

export function filterAndSortItems(items: Item[], query: InventoryQuery): Item[] {
  const term = query.q.toLowerCase();

  const result = items.filter((item) => {
    if (term) {
      const haystack = `${item.name} ${item.category} ${item.description}`.toLowerCase();
      if (!haystack.includes(term)) return false;
    }
    if (query.category && item.category !== query.category) return false;
    if (query.stock === "low" && item.quantity > LOW_STOCK_THRESHOLD) return false;
    return true;
  });

  const sorters: Record<string, (a: Item, b: Item) => number> = {
    newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
    oldest: (a, b) => a.createdAt.localeCompare(b.createdAt),
    "name-asc": (a, b) => a.name.localeCompare(b.name),
    "name-desc": (a, b) => b.name.localeCompare(a.name),
    "qty-asc": (a, b) => a.quantity - b.quantity,
    "qty-desc": (a, b) => b.quantity - a.quantity,
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
  };

  return result.sort(sorters[query.sort] ?? sorters.newest);
}