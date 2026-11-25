"use client";

import { useActionState } from "react";
import { deleteItemAction, type DeleteState } from "@/app/inventory/actions";

const initialState: DeleteState = {};

export default function DeleteButton({
  id,
  compact = false,
}: {
  id: string;
  compact?: boolean;
}) {
  const [state, formAction, pending] = useActionState(deleteItemAction, initialState);

  return (
    <form
      action={formAction}
      onSubmit={(e) => {
        if (!confirm("Delete this item? This cannot be undone.")) {
          e.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        disabled={pending}
        className={`rounded-md border border-red-300 font-medium text-red-700 hover:bg-red-50 disabled:opacity-60 ${
          compact ? "px-2 py-1 text-xs" : "px-4 py-2 text-sm"
        }`}
      >
        {pending ? "Deleting..." : "Delete"}
      </button>
      {state.error && (
        <p role="alert" className="mt-2 rounded-md bg-red-50 px-3 py-2 text-xs text-red-700">
          {state.error}
        </p>
      )}
    </form>
  );
}