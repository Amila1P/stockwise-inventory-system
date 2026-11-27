import Link from "next/link";
import { getSession } from "@/lib/auth";
import { getItems, LOW_STOCK_THRESHOLD } from "@/lib/inventory";
import {
  SORT_OPTIONS,
  filterAndSortItems,
  parseQuery,
} from "@/lib/inventory-query";
import DeleteButton from "@/components/DeleteButton";

const controlClass =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500";

export default async function InventoryPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = parseQuery(await searchParams);
  const session = await getSession();
  const isAdmin = session?.role === "admin";

  const allItems = await getItems();
  const items = filterAndSortItems(allItems, query);
  const categories = [...new Set(allItems.map((i) => i.category))].sort((a, b) =>
    a.localeCompare(b)
  );

  const isFiltered = query.q !== "" || query.category !== "" || query.stock !== "all";

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Inventory</h1>
          <p className="text-sm text-slate-600">
            Showing {items.length} of {allItems.length} item
            {allItems.length === 1 ? "" : "s"}
          </p>
        </div>
        <Link
          href="/inventory/new"
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          + Add item
        </Link>
      </div>

      {/* Search, filter and sort controls (GET form, so values go into the URL) */}
      <form
        key={JSON.stringify(query)}
        method="GET"
        action="/inventory"
        className="mt-6 grid gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5"
      >
        <div className="lg:col-span-2">
          <label htmlFor="q" className="mb-1 block text-xs font-medium uppercase text-slate-500">
            Search
          </label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={query.q}
            placeholder="Name, category or description"
            className={controlClass}
          />
        </div>

        <div>
          <label htmlFor="category" className="mb-1 block text-xs font-medium uppercase text-slate-500">
            Category
          </label>
          <select id="category" name="category" defaultValue={query.category} className={controlClass}>
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="stock" className="mb-1 block text-xs font-medium uppercase text-slate-500">
            Stock
          </label>
          <select id="stock" name="stock" defaultValue={query.stock} className={controlClass}>
            <option value="all">All items</option>
            <option value="low">Low stock only (≤ {LOW_STOCK_THRESHOLD})</option>
          </select>
        </div>

        <div>
          <label htmlFor="sort" className="mb-1 block text-xs font-medium uppercase text-slate-500">
            Sort by
          </label>
          <select id="sort" name="sort" defaultValue={query.sort} className={controlClass}>
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-5">
          <button
            type="submit"
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Apply
          </button>
          {isFiltered || query.sort !== "newest" ? (
            <Link
              href="/inventory"
              className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Reset
            </Link>
          ) : null}
        </div>
      </form>

      {allItems.length === 0 ? (
        <div className="mt-6 rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center text-slate-600">
          No items yet. Add your first item to get started.
        </div>
      ) : items.length === 0 ? (
        <div className="mt-6 rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center text-slate-600">
          No items match your search.{" "}
          <Link href="/inventory" className="font-medium text-indigo-600 hover:underline">
            Clear filters
          </Link>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3 text-right">Quantity</th>
                <th className="px-4 py-3 text-right">Price</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium">{item.name}</td>
                  <td className="px-4 py-3 text-slate-600">{item.category}</td>
                  <td className="px-4 py-3 text-right">
                    {item.quantity}
                    {item.quantity <= LOW_STOCK_THRESHOLD && (
                      <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-xs text-amber-800">
                        Low
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">${item.price.toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-start justify-end gap-2">
                      <Link
                        href={`/inventory/${item.id}`}
                        className="rounded-md border border-slate-300 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        View
                      </Link>
                      {isAdmin && <DeleteButton id={item.id} name={item.name} compact />}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}