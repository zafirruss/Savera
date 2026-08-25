"use client";
import { useEffect, useState } from "react";
import { Toaster } from "react-hot-toast";

/**
 * Wrapper yang hanya render Toaster di sisi client (setelah hydration selesai).
 * Ini mencegah hydration mismatch yang disebabkan oleh browser extension
 * (seperti Bitwarden) yang meng-inject atribut ke DOM sebelum React selesai load.
 */
export default function ClientToaster() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  if (!mounted) return null;

  return (
    <Toaster
      position="top-center"
      toastOptions={{
        duration: 4000,
        className: "!rounded-2xl !text-sm !font-medium !shadow-card-lg",
        success: {
          iconTheme: { primary: "#6F93A1", secondary: "white" },
          style: { background: "white", color: "#111827", border: "1px solid #e2ecf0" },
        },
        error: {
          iconTheme: { primary: "#FF1717", secondary: "white" },
          style: { background: "white", color: "#111827", border: "1px solid #fee2e2" },
        },
        style: {
          background: "white",
          color: "#111827",
          border: "1px solid #e2ecf0",
          borderRadius: "16px",
          fontSize: "13px",
        },
      }}
    />
  );
}
