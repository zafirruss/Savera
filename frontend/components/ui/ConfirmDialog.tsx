"use client";
import { motion, AnimatePresence } from "framer-motion";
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
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={onCancel}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              className="relative z-50 w-full max-w-sm"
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
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
