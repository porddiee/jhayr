import React from "react";

export default function DashboardLoading() {
  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      {/* Page Header Skeleton */}
      <div className="flex flex-col gap-2.5 pb-3.5 md:flex-row md:items-center md:justify-between border-b border-[#E5E9ED]">
        <div className="space-y-2">
          <div className="flex items-center gap-2.5">
            <div className="h-6 w-56 rounded bg-[#E5E9ED] animate-pulse" />
            <div className="h-5 w-20 rounded bg-[#E5E9ED]/70 animate-pulse" />
          </div>
          <div className="h-3.5 w-80 max-w-full rounded bg-[#E5E9ED]/60 animate-pulse" />
        </div>
        <div className="flex items-center gap-2">
          <div className="h-8 w-28 rounded-md bg-[#E5E9ED]/70 animate-pulse" />
          <div className="h-8 w-28 rounded-md bg-[#E5E9ED] animate-pulse" />
        </div>
      </div>

      {/* Top Stat Cards Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="rounded-lg border border-[#E5E9ED] bg-white p-4 space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <div className="h-3 w-24 rounded bg-[#E5E9ED] animate-pulse" />
              <div className="h-4 w-4 rounded bg-[#E5E9ED]/80 animate-pulse" />
            </div>
            <div className="h-7 w-20 rounded bg-[#E5E9ED] animate-pulse" />
            <div className="h-3 w-28 rounded bg-[#E5E9ED]/60 animate-pulse" />
          </div>
        ))}
      </div>

      {/* Main Content Card Skeleton */}
      <div className="rounded-lg border border-[#E5E9ED] bg-white p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-1.5">
            <div className="h-4 w-48 rounded bg-[#E5E9ED] animate-pulse" />
            <div className="h-3 w-64 rounded bg-[#E5E9ED]/60 animate-pulse" />
          </div>
          <span className="text-xs font-medium text-[#697586]">Loading data...</span>
        </div>

        <div className="space-y-2">
          {[0, 1, 2, 3, 4].map((row) => (
            <div
              key={row}
              className="flex items-center justify-between rounded-md border border-[#E5E9ED] bg-[#F5F7F8]/50 px-3.5 py-3"
            >
              <div className="flex items-center gap-3">
                <div className="h-5 w-5 rounded bg-[#E5E9ED] animate-pulse" />
                <div className="space-y-1.5">
                  <div className="h-3.5 w-44 rounded bg-[#E5E9ED] animate-pulse" />
                  <div className="h-2.5 w-24 rounded bg-[#E5E9ED]/60 animate-pulse" />
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="h-5 w-16 rounded bg-[#E5E9ED]/70 animate-pulse" />
                <div className="h-5 w-16 rounded bg-[#E5E9ED] animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
