
"use client";

import { useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { toast } from "sonner";

export default function LoginSuccessToast() {
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    if (searchParams.get("login") === "success") {
      toast.success("Welcome back to StockWise!", {id: "login-success",});

      router.replace("/dashboard", { scroll: false });
    }
  }, [searchParams, router]);

  return null;
}
