import Link from "next/link";

export default function Navbar() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-xl font-bold text-indigo-600">
          StockWise
        </Link>

        <div className="flex items-center gap-4 text-sm font-medium">
          <Link href="/dashboard" className="text-slate-600 hover:text-indigo-600">
            Dashboard
          </Link>
          <Link href="/inventory" className="text-slate-600 hover:text-indigo-600">
            Inventory
          </Link>
          <Link
            href="/login"
            className="rounded-md bg-indigo-600 px-3 py-1.5 text-white hover:bg-indigo-700"
          >
            Login
          </Link>
        </div>
      </nav>
    </header>
  );
}