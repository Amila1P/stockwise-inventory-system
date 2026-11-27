import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { Toaster } from "sonner";
import { Suspense } from "react";
import FlashToast from "@/components/FlashToast";

export const metadata: Metadata = {
  title: "StockWise | Inventory Management",
  description: "A simple web-based inventory management system for your team.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased">
        <Navbar />
        <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
        
        <Toaster position="top-right" richColors closeButton />
        <Suspense fallback={null}>
          <FlashToast />
        </Suspense>
        
      </body>
    </html>
  );
}