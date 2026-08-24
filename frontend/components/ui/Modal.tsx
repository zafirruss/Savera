"use client";
import { useEffect, useRef, ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  size?: "sm" | "md" | "lg";
}

const sizes = { sm: "max-w-sm", md: "max-w-md", lg: "max-w-xl" };

export function Modal({ isOpen, onClose, title, children, size = "md" }: ModalProps) {
  const mounted = useRef(false);

  // Pastikan hanya render di client (Portal butuh document)
  useEffect(() => { mounted.current = true; }, []);

  // Kunci scroll body saat modal terbuka
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  // Tutup dengan ESC
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Portal: render ke document.body agar benar-benar di luar
  // semua parent transform / overflow yang bisa menggeser fixed positioning
  const modalContent = (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 99999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
        backgroundColor: "rgba(0,0,0,0.45)",
      }}
      onClick={onClose}
    >
      {/* Backdrop blur via pseudo — tidak mempengaruhi fixed children */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backdropFilter: "blur(6px)",
          WebkitBackdropFilter: "blur(6px)",
          pointerEvents: "none",
        }}
      />

      {/* Modal panel */}
      <div
        className={`relative w-full ${sizes[size]}`}
        style={{ animation: "modal-enter 0.22s cubic-bezier(0.34,1.56,0.64,1) both" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-white dark:bg-[#16202e] rounded-3xl shadow-2xl border border-[#e2ecf0] dark:border-[#2a3a4e] overflow-hidden flex flex-col"
          style={{ maxHeight: "calc(100vh - 2rem)" }}
        >
          {/* Header */}
          {title && (
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#e2ecf0] dark:border-[#2a3a4e] flex-shrink-0">
              <h2 className="text-base font-bold text-[#111827] dark:text-slate-100">{title}</h2>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-xl flex items-center justify-center text-[#9ca3af] hover:bg-[#f0f6f8] dark:hover:bg-[#1e2a3a] transition-colors"
                aria-label="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Content — scrollable */}
          <div className="p-6 overflow-y-auto">
            {children}
          </div>
        </div>
      </div>
    </div>
  );

  // Render ke document.body via Portal
  return createPortal(modalContent, document.body);
}
