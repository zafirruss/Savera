"use client";
import { motion } from "framer-motion";
import { ReactNode } from "react";

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  secondaryAction?: ReactNode;
  /** bg color token untuk icon container, default teal */
  iconBg?: string;
  className?: string;
}

/**
 * Reusable empty state component — premium look with animated icon and subtle gradient bg.
 */
export default function EmptyState({
  icon,
  title,
  description,
  action,
  secondaryAction,
  iconBg = "bg-gradient-to-br from-[#6F93A1]/10 to-[#4A7B8C]/10",
  className = "",
}: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className={`flex flex-col items-center justify-center text-center py-14 px-6 ${className}`}
    >
      {/* Icon with layered glow */}
      <div className="relative mb-5">
        <div className="absolute inset-0 scale-150 blur-2xl bg-[#6F93A1]/10 rounded-full" />
        <motion.div
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1, type: "spring", stiffness: 260, damping: 20 }}
          className={`relative w-16 h-16 rounded-3xl ${iconBg} flex items-center justify-center shadow-sm border border-white/50 dark:border-white/5`}
        >
          {icon}
        </motion.div>
      </div>

      <motion.h3
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="text-base font-bold text-[#111827] dark:text-slate-100 mb-2"
      >
        {title}
      </motion.h3>

      {description && (
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-sm text-[#9ca3af] dark:text-slate-500 max-w-xs leading-relaxed mb-5"
        >
          {description}
        </motion.p>
      )}

      {(action || secondaryAction) && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="flex flex-col sm:flex-row gap-2.5 justify-center"
        >
          {action}
          {secondaryAction}
        </motion.div>
      )}
    </motion.div>
  );
}
