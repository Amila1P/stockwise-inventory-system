"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useActionState } from "react";
import { addItemAction, type AddItemState } from "../actions";

const initialState: AddItemState = {};

const inputClass =
  "block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 aria-[invalid=true]:border-red-400 aria-[invalid=true]:focus:ring-red-500/20";

function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-red-600">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}

export default function NewItemPage() {
  const [state, formAction, pending] = useActionState(addItemAction, initialState);
  const v = state.values;
  const e = state.fieldErrors;

  const ariaFor = (field: keyof NonNullable<typeof e>) => ({
    "aria-invalid": e?.[field] ? (true as const) : undefined,
    "aria-describedby": e?.[field] ? `${field}-error` : undefined,
  });

  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/inventory" className="text-sm font-medium text-indigo-600 hover:underline">
        &larr; Back to inventory
      </Link>

      <div className="mt-4">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Add item</h1>
        <p className="mt-1 text-sm text-slate-600">
          Enter the details of the new stock item. Fields marked * are required.
        </p>
      </div>

      <form
        action={formAction}
        className="mt-6 space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
      >
        {state.error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M12 8v4M12 16h.01" />
            </svg>
            <span>{state.error}</span>
          </div>
        )}

        {/* Basic details */}
        <fieldset className="space-y-5">
          <legend className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Basic details
          </legend>

          <Field id="name" label="Name *" error={e?.name}>
            <input
              id="name"
              name="name"
              defaultValue={v?.name}
              placeholder="e.g. Wireless Mouse"
              autoFocus
              maxLength={100}
              className={inputClass}
              {...ariaFor("name")}
            />
          </Field>

          <Field
            id="category"
            label="Category *"
            hint="Items with the same category are grouped in the inventory filters."
            error={e?.category}
          >
            <input
              id="category"
              name="category"
              defaultValue={v?.category}
              placeholder="e.g. Electronics"
              maxLength={50}
              className={inputClass}
              {...ariaFor("category")}
            />
          </Field>
        </fieldset>

        {/* Stock and pricing */}
        <fieldset className="space-y-5 border-t border-slate-100 pt-6">
          <legend className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Stock and pricing
          </legend>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              id="quantity"
              label="Quantity *"
              hint="Whole number, 0 or more."
              error={e?.quantity}
            >
              <input
                id="quantity"
                name="quantity"
                type="number"
                min="0"
                step="1"
                inputMode="numeric"
                defaultValue={v?.quantity}
                placeholder="0"
                className={inputClass}
                {...ariaFor("quantity")}
              />
            </Field>

            <Field
              id="price"
              label="Price *"
              hint="Price per unit, 0 or more."
              error={e?.price}
            >
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-sm text-slate-500">
                  $
                </span>
                <input
                  id="price"
                  name="price"
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  defaultValue={v?.price}
                  placeholder="0.00"
                  className={`${inputClass} pl-7`}
                  {...ariaFor("price")}
                />
              </div>
            </Field>
          </div>
        </fieldset>

        {/* Description */}
        <fieldset className="space-y-5 border-t border-slate-100 pt-6">
          <legend className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Description
          </legend>

          <Field
            id="description"
            label="Description (optional)"
            hint="Up to 500 characters."
            error={e?.description}
          >
            <textarea
              id="description"
              name="description"
              rows={4}
              maxLength={500}
              defaultValue={v?.description}
              placeholder="A short description of the item"
              className={inputClass}
              {...ariaFor("description")}
            />
          </Field>
        </fieldset>

        {/* Actions */}
        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
          <Link
            href="/inventory"
            className="rounded-lg border border-slate-300 px-5 py-2.5 text-center text-sm font-medium text-slate-700 transition hover:bg-slate-100"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={pending}
            className="flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {pending && (
              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
                <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="4" strokeLinecap="round" className="opacity-75" />
              </svg>
            )}
            {pending ? "Saving..." : "Save item"}
          </button>
        </div>
      </form>
    </div>
  );
}