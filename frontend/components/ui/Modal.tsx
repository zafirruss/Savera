"use client";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { ReactNode } from "react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  size?: "sm" | "md" | "lg";
}

const sizes = { sm: "max-w-sm", md: "max-w-md", lg: "max-w-xl" };

export function Modal({ isOpen, onClose, title, children, size = "md" }: ModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={onClose}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              transition={{ type: "spring", stiffness: 300, damping: 28 }}
              className={`relative z-50 w-full ${sizes[size]}`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-white dark:bg-[#16202e] rounded-3xl shadow-2xl border border-[#e2ecf0] dark:border-[#2a3a4e] overflow-hidden">
                {title && (
                  <div className="flex items-center justify-between px-6 py-4 border-b border-[#e2ecf0] dark:border-[#2a3a4e]">
                    <h2 className="text-base font-bold text-[#111827] dark:text-slate-100">{title}</h2>
                    <button onClick={onClose}
                      className="w-8 h-8 rounded-xl flex items-center justify-center text-[#9ca3af] hover:bg-[#f0f6f8] dark:hover:bg-[#1e2a3a] transition-colors">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
                <div className="p-6">{children}</div>
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
