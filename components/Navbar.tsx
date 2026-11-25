import Link from "next/link";
import { getSession } from "@/lib/auth";
import { logoutAction } from "@/app/login/actions";

export default async function Navbar() {
  const session = await getSession();

  return (
    <header className="border-b border-slate-200 bg-white">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
        <Link href="/" className="text-xl font-bold text-indigo-600">
          StockWise
        </Link>

        <div className="flex w-full items-center justify-between text-xs font-medium sm:text-sm md:w-auto md:justify-end md:gap-4">
          {session ? (
            <>
              <Link href="/dashboard" className="text-slate-600 hover:text-indigo-600">
                Dashboard
              </Link>
              <Link href="/inventory" className="text-slate-600 hover:text-indigo-600">
                Inventory
              </Link>
              <span className="text-slate-500">
                {session.name}{" "}
                <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-xs uppercase text-indigo-700">
                  {session.role}
                </span>
              </span>
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="rounded-md border border-slate-300 px-3 py-1.5 text-slate-700 hover:bg-slate-100"
                >
                  Log out
                </button>
              </form>
            </>
          ) : (
            <Link
              href="/login"
              className="rounded-md bg-indigo-600 px-3 py-1.5 text-white hover:bg-indigo-700"
            >
              Login
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}