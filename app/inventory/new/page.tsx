"use client";

import Link from "next/link";
import { useActionState } from "react";
import { addItemAction, type AddItemState } from "../actions";

const initialState: AddItemState = {};

const inputClass =
  "mt-1 w-full rounded-md border border-slate-300 px-3 py-2 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-xs text-red-600">{message}</p>;
}

export default function NewItemPage() {
  const [state, formAction, pending] = useActionState(addItemAction, initialState);
  const v = state.values;
  const e = state.fieldErrors;

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-2xl font-bold">Add item</h1>

      <form
        action={formAction}
        className="mt-6 space-y-4 rounded-lg border border-slate-200 bg-white p-6"
      >
        {state.error && (
          <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {state.error}
          </p>
        )}

        <div>
          <label htmlFor="name" className="block text-sm font-medium">Name</label>
          <input id="name" name="name" defaultValue={v?.name} className={inputClass} />
          <FieldError message={e?.name} />
        </div>

        <div>
          <label htmlFor="category" className="block text-sm font-medium">Category</label>
          <input id="category" name="category" defaultValue={v?.category} className={inputClass} />
          <FieldError message={e?.category} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="quantity" className="block text-sm font-medium">Quantity</label>
            <input
              id="quantity"
              name="quantity"
              type="number"
              min="0"
              step="1"
              defaultValue={v?.quantity}
              className={inputClass}
            />
            <FieldError message={e?.quantity} />
          </div>
          <div>
            <label htmlFor="price" className="block text-sm font-medium">Price ($)</label>
            <input
              id="price"
              name="price"
              type="number"
              min="0"
              step="0.01"
              defaultValue={v?.price}
              className={inputClass}
            />
            <FieldError message={e?.price} />
          </div>
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium">Description</label>
          <textarea
            id="description"
            name="description"
            rows={3}
            defaultValue={v?.description}
            className={inputClass}
          />
          <FieldError message={e?.description} />
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={pending}
            className="rounded-md bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {pending ? "Saving..." : "Save item"}
          </button>
          <Link
            href="/inventory"
            className="rounded-md border border-slate-300 px-4 py-2 font-medium text-slate-700 hover:bg-slate-100"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}