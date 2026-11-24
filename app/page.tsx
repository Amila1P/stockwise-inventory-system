import Link from "next/link";
import { getSession } from "@/lib/auth";

export default async function Home() {
  const session = await getSession();

  return (
    <div className="py-12 text-center sm:py-20">
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
        Keep your stock <span className="text-indigo-600">under control</span>
      </h1>
      <p className="mx-auto mt-4 max-w-xl text-lg text-slate-600">
        StockWise is a simple inventory management system. Browse your stock,
        track quantities and prices, and let administrators manage items, all
        in one secure place.
      </p>

      <div className="mt-8 flex justify-center gap-3">
        {session ? (
          <Link
            href="/dashboard"
            className="rounded-md bg-indigo-600 px-5 py-2.5 font-medium text-white hover:bg-indigo-700"
          >
            Go to Dashboard
          </Link>
        ) : (
          <Link
            href="/login"
            className="rounded-md bg-indigo-600 px-5 py-2.5 font-medium text-white hover:bg-indigo-700"
          >
            Get started: Log in
          </Link>
        )}
      </div>

      <div className="mt-16 grid gap-4 text-left sm:grid-cols-3">
        {[
          ["Track stock", "See every item with its category, quantity and price."],
          ["Role-based access", "Staff can view and add items. Only admins can delete."],
          ["Always up to date", "Your dashboard summarises totals and low-stock items."],
        ].map(([title, text]) => (
          <div key={title} className="rounded-lg border border-slate-200 bg-white p-5">
            <h3 className="font-semibold">{title}</h3>
            <p className="mt-1 text-sm text-slate-600">{text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}