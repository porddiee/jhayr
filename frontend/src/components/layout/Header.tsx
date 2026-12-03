"use client";

import React from "react";
import Link from "next/link";

export function Header() {
  return (
    <header className="sticky top-0 z-20 flex h-16 w-full items-center justify-end border-b border-slate-200 bg-white/95 px-6 backdrop-blur-md shadow-sm">
      {/* User profile link */}
      <Link
        href="/settings"
        className="flex items-center gap-2.5 hover:opacity-80 transition-opacity"
      >
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-sky-500 to-blue-600 text-white font-bold text-xs shadow-xs">
          PH
        </div>
        <div className="hidden sm:flex flex-col text-left">
          <span className="text-xs font-semibold text-slate-800">CPE Analyst</span>
          <span className="text-[10px] text-sky-600 font-medium">Trend Intelligence</span>
        </div>
      </Link>
    </header>
  );
}
