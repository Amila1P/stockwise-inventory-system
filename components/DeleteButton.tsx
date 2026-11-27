"use client";

import { useActionState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { deleteItemAction, type DeleteState } from "@/app/inventory/actions";

const initialState: DeleteState = {};

export default function DeleteButton({
  id,
  name,
  compact = false,
}: {
  id: string;
  name?: string;
  compact?: boolean;
}) {
  const [state, formAction, pending] = useActionState(deleteItemAction, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.error) toast.error(state.error);
  }, [state]);

  function confirmDelete() {
    toast("Delete this item?", {
      id: `confirm-${id}`,
      description: name
        ? `"${name}" will be permanently removed.`
        : "This cannot be undone.",
      duration: Infinity, // stays until the user chooses
      action: {
        label: "Delete",
        onClick: () => formRef.current?.requestSubmit(),
      },
      cancel: {
        label: "Cancel",
        onClick: () => {},
      },
    });
  }

  return (
    <form ref={formRef} action={formAction}>
      <input type="hidden" name="id" value={id} />
      <button
        type="button"
        onClick={confirmDelete}
        disabled={pending}
        className={`rounded-md border border-red-300 font-medium text-red-700 hover:bg-red-50 disabled:opacity-60 ${
          compact ? "px-2 py-1 text-xs" : "px-4 py-2 text-sm"
        }`}
      >
        {pending ? "Deleting..." : "Delete"}
      </button>
    </form>
  );
}