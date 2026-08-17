import React from "react";
import { cn } from "@/lib/utils";

export function Skeleton({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <div
      className={cn("rounded-2xl overflow-hidden relative", className)}
      style={style}
    >
      <div className="absolute inset-0 bg-[#f0f6f8] dark:bg-[#1e2a3a]" />
      <div
        className="absolute inset-0"
        style={{
          background: "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.6) 50%, transparent 100%)",
          backgroundSize: "200% 100%",
          animation: "shimmer 1.5s infinite",
        }}
      />
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="rounded-3xl bg-white border border-[#e2ecf0] p-5 shadow-card">
      <Skeleton className="w-11 h-11 rounded-2xl mb-4" />
      <Skeleton className="h-3 w-24 mb-2" />
      <Skeleton className="h-7 w-32" />
      <Skeleton className="h-3 w-20 mt-2" />
    </div>
  );
}

export function TransactionSkeleton() {
  return (
    <div className="flex items-center gap-4 px-5 py-4">
      <Skeleton className="w-9 h-9 rounded-2xl flex-shrink-0" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-3.5 w-32" />
        <Skeleton className="h-3 w-24" />
      </div>
      <div className="text-right space-y-2">
        <Skeleton className="h-3.5 w-20 ml-auto" />
        <Skeleton className="h-3 w-16 ml-auto" />
      </div>
    </div>
  );
}

export function ChartSkeleton() {
  return (
    <div className="space-y-3 py-4">
      <div className="flex items-end gap-2 h-44 px-4">
        {[60,80,45,90,70,55,85,65,75,50,88,72].map((h,i) => (
          <Skeleton key={i} style={{ height: `${h}%` }} className="flex-1 rounded-t-lg rounded-b-none" />
        ))}
      </div>
    </div>
  );
}

export function SavingGoalSkeleton() {
  return (
    <div className="rounded-3xl bg-white border border-[#e2ecf0] p-5 shadow-card">
      <div className="flex items-start gap-3 mb-3">
        <Skeleton className="w-10 h-10 rounded-2xl flex-shrink-0" />
        <div className="flex-1 space-y-2"><Skeleton className="h-4 w-32" /><Skeleton className="h-3 w-20" /></div>
      </div>
      <Skeleton className="h-2 w-full rounded-full mb-2" />
      <div className="flex justify-between"><Skeleton className="h-3 w-20" /><Skeleton className="h-3 w-20" /></div>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-5 max-w-6xl">
      <div className="space-y-2"><Skeleton className="h-4 w-48" /><Skeleton className="h-7 w-64" /></div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">{[0,1,2].map(i => <StatCardSkeleton key={i} />)}</div>
      <div className="rounded-3xl bg-white border border-[#e2ecf0] p-5 shadow-card">
        <Skeleton className="h-5 w-40 mb-4" /><ChartSkeleton />
      </div>
    </div>
  );
}

export function AnalyticsSkeleton() {
  return (
    <div className="space-y-5 max-w-5xl">
      <div className="space-y-2"><Skeleton className="h-7 w-48" /><Skeleton className="h-4 w-32" /></div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">{[0,1,2,3].map(i => <StatCardSkeleton key={i} />)}</div>
      <div className="rounded-3xl bg-white border border-[#e2ecf0] p-5 shadow-card">
        <Skeleton className="h-5 w-48 mb-4" /><ChartSkeleton />
      </div>
    </div>
  );
}

export function PageLoadingSkeleton() {
  return (
    <div className="space-y-4 max-w-4xl">
      <div className="space-y-2"><Skeleton className="h-7 w-40" /><Skeleton className="h-4 w-56" /></div>
      <div className="grid grid-cols-3 gap-4">{[0,1,2].map(i => <StatCardSkeleton key={i} />)}</div>
      <div className="rounded-3xl bg-white border border-[#e2ecf0] shadow-card overflow-hidden">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 px-5 py-4 border-b border-[#f0f6f8] last:border-0">
            <Skeleton className="w-9 h-9 rounded-2xl flex-shrink-0" />
            <div className="flex-1 space-y-2"><Skeleton className="h-3.5 w-28" /><Skeleton className="h-3 w-20" /></div>
            <Skeleton className="h-4 w-24" />
          </div>
        ))}
      </div>
    </div>
  );
}
