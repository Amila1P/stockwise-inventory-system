"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

const MESSAGES = {
  added: "Item added successfully.",
  deleted: "Item deleted.",
} as const;

export default function FlashToast() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const key = params.get("added")
      ? "added"
      : params.get("deleted")
      ? "deleted"
      : null;
    if (!key) return;

    toast.success(MESSAGES[key], { id: key }); // id stops duplicate toasts in dev
    router.replace(pathname, { scroll: false }); // remove ?added=1 from the URL
  }, [params, pathname, router]);

  return null;
}