"use client";
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Button } from "./Button";
import { AlertTriangle } from "lucide-react";

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "warning";
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
}

export function ConfirmDialog({
  isOpen, title, message,
  confirmLabel = "Ya, Hapus", cancelLabel = "Batal",
  variant = "danger", onConfirm, onCancel, loading = false,
}: ConfirmDialogProps) {
  // ESC key handler
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onCancel(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  const content = (
    <div
      style={{
        position: "fixed",
        top: 0, left: 0, right: 0, bottom: 0,
        zIndex: 99999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
        backgroundColor: "rgba(0,0,0,0.45)",
      }}
      onClick={onCancel}
    >
      {/* Backdrop blur */}
      <div style={{
        position: "absolute", inset: 0,
        backdropFilter: "blur(6px)", WebkitBackdropFilter: "blur(6px)",
        pointerEvents: "none",
      }} />

      <div
        className="relative w-full max-w-sm"
        style={{ animation: "modal-enter 0.22s cubic-bezier(0.34,1.56,0.64,1) both" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-white dark:bg-[#16202e] rounded-3xl shadow-2xl border border-[#e2ecf0] dark:border-[#2a3a4e] p-6 text-center">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 ${variant === "danger" ? "bg-red-50" : "bg-amber-50"}`}>
            <AlertTriangle className={`w-7 h-7 ${variant === "danger" ? "text-[#FF1717]" : "text-amber-500"}`} />
          </div>
          <h3 className="text-base font-bold mb-2 text-[#111827] dark:text-slate-100">{title}</h3>
          <p className="text-sm text-[#6b7280] mb-6 leading-relaxed">{message}</p>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={onCancel} className="flex-1" disabled={loading}>{cancelLabel}</Button>
            <Button variant={variant === "danger" ? "danger" : "primary"} onClick={onConfirm} loading={loading} className="flex-1">{confirmLabel}</Button>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(content, document.body);
}
