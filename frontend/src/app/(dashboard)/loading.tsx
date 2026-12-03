import React from "react";

export default function DashboardLoading() {
  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Page Header Skeleton */}
      <div className="flex flex-col gap-4 pb-6 md:flex-row md:items-center md:justify-between border-b border-slate-200">
        <div className="space-y-2.5">
          <div className="flex items-center gap-3">
            <div className="h-7 w-64 rounded-lg bg-slate-200/80 animate-pulse" />
            <div className="h-5 w-24 rounded-full bg-sky-100 animate-pulse" />
          </div>
          <div className="h-4 w-96 max-w-full rounded-md bg-slate-200/60 animate-pulse" />
        </div>
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-36 rounded-lg bg-sky-100/80 animate-pulse" />
          <div className="h-9 w-32 rounded-lg bg-slate-200/80 animate-pulse" />
        </div>
      </div>

      {/* Top Stat Cards Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="h-3.5 w-24 rounded bg-slate-200/80 animate-pulse" />
              <div className="h-9 w-9 rounded-lg bg-sky-50 border border-sky-100 animate-pulse" />
            </div>
            <div className="h-7 w-20 rounded-md bg-slate-200/90 animate-pulse" />
            <div className="h-3 w-32 rounded bg-slate-100 animate-pulse" />
          </div>
        ))}
      </div>

      {/* Main Content Card Skeleton */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-5 w-52 rounded-md bg-slate-200/80 animate-pulse" />
            <div className="h-3.5 w-72 rounded bg-slate-100 animate-pulse" />
          </div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-600">
            <span className="inline-flex gap-1 items-end h-4">
              <span className="w-1 h-2 bg-sky-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
              <span className="w-1 h-3.5 bg-sky-600 rounded-full animate-bounce [animation-delay:-0.15s]" />
              <span className="w-1 h-2.5 bg-blue-600 rounded-full animate-bounce" />
            </span>
            <span>Loading PH Analytics...</span>
          </div>
        </div>

        {/* Table / Chart Placeholder Rows */}
        <div className="space-y-3 pt-2">
          {[0, 1, 2, 3, 4].map((row) => (
            <div
              key={row}
              className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/60 px-4 py-3.5"
            >
              <div className="flex items-center gap-3">
                <div className="h-6 w-6 rounded-md bg-slate-200/80 animate-pulse" />
                <div className="space-y-1.5">
                  <div className="h-4 w-48 rounded bg-slate-200/80 animate-pulse" />
                  <div className="h-3 w-28 rounded bg-slate-100 animate-pulse" />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-6 w-16 rounded-full bg-sky-100/70 animate-pulse" />
                <div className="h-6 w-20 rounded-full bg-slate-200/70 animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
