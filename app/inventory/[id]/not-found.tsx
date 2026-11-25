import Link from "next/link";

export default function ItemNotFound() {
  return (
    <div className="mx-auto max-w-md rounded-lg border border-slate-200 bg-white p-8 text-center">
      <h1 className="text-xl font-bold">Item not found</h1>
      <p className="mt-2 text-sm text-slate-600">
        This item doesn&apos;t exist, or it has been deleted.
      </p>
      <Link
        href="/inventory"
        className="mt-4 inline-block rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
      >
        Back to inventory
      </Link>
    </div>
  );
}