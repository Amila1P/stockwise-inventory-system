import Link from "next/link";
import { notFound } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getItem, LOW_STOCK_THRESHOLD } from "@/lib/inventory";
import DeleteButton from "@/components/DeleteButton";

export default async function ItemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const item = await getItem(id);
  if (!item) notFound();

  const session = await getSession();
  const isAdmin = session?.role === "admin";
  const lowStock = item.quantity <= LOW_STOCK_THRESHOLD;

  const rows: [string, React.ReactNode][] = [
    ["Category", item.category],
    ["Quantity", (
      <>
        {item.quantity}
        {lowStock && (
          <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-xs text-amber-800">
            Low stock
          </span>
        )}
      </>
    )],
    ["Price", `$${item.price.toFixed(2)}`],
    ["Added on", new Date(item.createdAt).toLocaleDateString("en-GB", {
      day: "numeric", month: "short", year: "numeric",
    })],
  ];

  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/inventory" className="text-sm text-indigo-600 hover:underline">
        &larr; Back to inventory
      </Link>

      <div className="mt-4 rounded-lg border border-slate-200 bg-white p-6">
        <h1 className="text-2xl font-bold">{item.name}</h1>

        <dl className="mt-4 grid gap-3 sm:grid-cols-2">
          {rows.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs uppercase text-slate-500">{label}</dt>
              <dd className="mt-0.5 font-medium">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-4">
          <dt className="text-xs uppercase text-slate-500">Description</dt>
          <dd className="mt-0.5 text-slate-700">
            {item.description || "No description provided."}
          </dd>
        </div>

        {isAdmin && (
          <div className="mt-6 border-t border-slate-100 pt-4">
            <DeleteButton id={item.id} name={item.name}/>
          </div>
        )}
      </div>
    </div>
  );
}