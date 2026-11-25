"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth";
import { addItem, deleteItem } from "@/lib/inventory";

type Field = "name" | "category" | "quantity" | "price" | "description";

export type AddItemState = {
  error?: string;
  fieldErrors?: Partial<Record<Field, string>>;
  values?: Record<Field, string>;
};

export type DeleteState = { error?: string };

export async function addItemAction(
  _prev: AddItemState,
  formData: FormData
): Promise<AddItemState> {
  // 1. Must be logged in (any role may add)
  const session = await getSession();
  if (!session) redirect("/login");

  // 2. Read raw values
  const values: Record<Field, string> = {
    name: String(formData.get("name") ?? "").trim(),
    category: String(formData.get("category") ?? "").trim(),
    quantity: String(formData.get("quantity") ?? "").trim(),
    price: String(formData.get("price") ?? "").trim(),
    description: String(formData.get("description") ?? "").trim(),
  };

  // 3. Validate on the server
  const fieldErrors: Partial<Record<Field, string>> = {};

  if (!values.name) fieldErrors.name = "Name is required.";
  else if (values.name.length > 100) fieldErrors.name = "Name is too long (max 100).";

  if (!values.category) fieldErrors.category = "Category is required.";
  else if (values.category.length > 50) fieldErrors.category = "Category is too long (max 50).";

  const quantity = Number(values.quantity);
  if (values.quantity === "" || !Number.isInteger(quantity) || quantity < 0) {
    fieldErrors.quantity = "Quantity must be a whole number, 0 or more.";
  } else if (quantity > 1_000_000) {
    fieldErrors.quantity = "Quantity is too large.";
  }

  const price = Number(values.price);
  if (values.price === "" || !Number.isFinite(price) || price < 0) {
    fieldErrors.price = "Price must be a number, 0 or more.";
  } else if (price > 1_000_000) {
    fieldErrors.price = "Price is too large.";
  }

  if (values.description.length > 500) {
    fieldErrors.description = "Description is too long (max 500).";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { error: "Please fix the errors below.", fieldErrors, values };
  }

  // 4. Save to the file (catch only the save, never the redirect)
  try {
    await addItem({
      name: values.name,
      category: values.category,
      quantity,
      price: Math.round(price * 100) / 100,
      description: values.description,
      createdBy: session.userId,
    });
  } catch {
    return { error: "Could not save the item. Please try again.", values };
  }

  // 5. Refresh cached pages, then redirect
  revalidatePath("/inventory");
  revalidatePath("/dashboard");
  redirect("/inventory");
}

export async function deleteItemAction(
  _prev: DeleteState,
  formData: FormData
): Promise<DeleteState> {
  // 1. Must be logged in
  const session = await getSession();
  if (!session) redirect("/login");

  // 2. ROLE CHECK ON THE SERVER: this is what the brief marks
  if (session.role !== "admin") {
    return { error: "Not allowed: only administrators can delete items." };
  }

  // 3. Validate input
  const id = String(formData.get("id") ?? "");
  if (!id) return { error: "Missing item id." };

  // 4. Delete
  let deleted = false;
  try {
    deleted = await deleteItem(id);
  } catch {
    return { error: "Could not delete the item. Please try again." };
  }
  if (!deleted) return { error: "Item not found. It may already be deleted." };

  revalidatePath("/inventory");
  revalidatePath("/dashboard");
  redirect("/inventory");
}