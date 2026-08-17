"use client";
import { motion } from "framer-motion";
import { Lightbulb } from "lucide-react";

export default function InsightCard({ insights }: { insights: string[] }) {
  if (!insights.length) return null;
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      className="rounded-3xl bg-gradient-to-br from-[#f0f6f8] to-[#e8f4f7] dark:from-[#1e2a3a] dark:to-[#1a2840] border border-[#daeaf0] dark:border-[#2a3a4e] p-5">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-7 h-7 rounded-xl bg-[#6F93A1]/10 flex items-center justify-center">
          <Lightbulb className="w-4 h-4 text-[#6F93A1]" />
        </div>
        <span className="font-semibold text-[#6F93A1] text-sm">Smart Insights</span>
      </div>
      <ul className="space-y-2">
        {insights.map((insight, i) => (
          <motion.li key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
            className="flex items-start gap-2 text-sm text-[#4A7B8C] dark:text-[#8fb4c4]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#6F93A1] mt-2 flex-shrink-0" />
            {insight}
          </motion.li>
        ))}
      </ul>
    </motion.div>
  );
}
