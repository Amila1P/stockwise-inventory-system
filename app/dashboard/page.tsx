import Link from "next/link";
import { getSession } from "@/lib/auth";
import { getItems, LOW_STOCK_THRESHOLD } from "@/lib/inventory";
import LoginSuccessToast from "@/components/LoginSuccessToast";

function StatCard({
  label,
  value,
  tone = "default",
}: {
  label: string;
  value: string | number;
  tone?: "default" | "warning";
}) {
  const toneClass =
    tone === "warning" ? "text-amber-600" : "text-slate-900";
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5">
      <p className="text-xs font-medium uppercase text-slate-500">{label}</p>
      <p className={`mt-2 text-3xl font-bold ${toneClass}`}>{value}</p>
    </div>
  );
}

export default async function DashboardPage() {
  const session = await getSession();
  const items = await getItems();

  const totalItems = items.length;
  const totalStock = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalValue = items.reduce((sum, i) => sum + i.quantity * i.price, 0);
  const lowStock = items
    .filter((i) => i.quantity <= LOW_STOCK_THRESHOLD)
    .sort((a, b) => a.quantity - b.quantity);
  const recent = [...items]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);

  return (
    <div>
      <LoginSuccessToast />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="mt-1 text-slate-600">
            Welcome, <strong>{session?.name}</strong>{" "}
            <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-xs font-medium uppercase text-indigo-700">
              {session?.role}
            </span>
          </p>
        </div>
        <Link
          href="/inventory/new"
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          + Add item
        </Link>
      </div>

      {/* Summary cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total items" value={totalItems} />
        <StatCard label="Total stock quantity" value={totalStock} />
        <StatCard
          label="Low-stock items"
          value={lowStock.length}
          tone={lowStock.length > 0 ? "warning" : "default"}
        />
        <StatCard
          label="Inventory value"
          value={`$${totalValue.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`}
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Low stock */}
        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="font-semibold">Low stock (≤ {LOW_STOCK_THRESHOLD})</h2>
          {lowStock.length === 0 ? (
            <p className="mt-3 text-sm text-slate-600">
              All items are well stocked.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100">
              {lowStock.map((item) => (
                <li key={item.id} className="flex items-center justify-between py-2 text-sm">
                  <Link
                    href={`/inventory/${item.id}`}
                    className="font-medium text-indigo-600 hover:underline"
                  >
                    {item.name}
                  </Link>
                  <span className="rounded bg-amber-100 px-2 py-0.5 text-xs text-amber-800">
                    {item.quantity} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Recently added */}
        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="font-semibold">Recently added</h2>
          {recent.length === 0 ? (
            <p className="mt-3 text-sm text-slate-600">No items yet.</p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100">
              {recent.map((item) => (
                <li key={item.id} className="flex items-center justify-between py-2 text-sm">
                  <Link
                    href={`/inventory/${item.id}`}
                    className="font-medium text-indigo-600 hover:underline"
                  >
                    {item.name}
                  </Link>
                  <span className="text-slate-500">
                    {new Date(item.createdAt).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                    })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="mt-6">
        <Link href="/inventory" className="text-sm text-indigo-600 hover:underline">
          View full inventory &rarr;
        </Link>
      </div>
    </div>
  );
}