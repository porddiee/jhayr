"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Flame,
  TrendingUp,
  Compass,
  LayoutDashboard,
  Database,
  Settings,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { title: "Trends", href: "/trends", icon: Flame, badge: "Live" },
  { title: "Predictor", href: "/predictions", icon: TrendingUp, badge: "AI" },
  { title: "Explorer", href: "/explorer", icon: Compass },
  { title: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { title: "Datasets", href: "/data-sources", icon: Database },
  { title: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(true);
  const pathname = usePathname();

  return (
    <aside
      onMouseEnter={() => setCollapsed(false)}
      onMouseLeave={() => setCollapsed(true)}
      className={cn(
        "relative flex flex-col border-r border-sky-800/40 bg-gradient-to-b from-sky-600 via-sky-700 to-blue-800 text-white transition-all duration-300 ease-in-out z-30 select-none shadow-md",
        collapsed ? "w-16" : "w-64"
      )}
    >
      {/* Brand Header */}
      <div
        className={cn(
          "flex h-16 items-center border-b border-white/15",
          collapsed ? "justify-center px-2" : "justify-between px-4"
        )}
      >
        <Link href="/trends" className="flex items-center gap-3 overflow-hidden">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-sky-600 shadow-sm ring-2 ring-white/30">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-5 w-5"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 17l5-5 4 3 7-8" />
              <path d="M15 7h4v4" />
              <circle cx="19" cy="7" r="1.5" fill="currentColor" stroke="none" />
              <path d="M3 20h18" opacity="0.35" />
            </svg>
          </div>
          {!collapsed && (
            <div className="flex flex-col truncate">
              <span className="text-base font-bold tracking-tight text-white flex items-center gap-1.5">
                TrendPredict
                <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-white text-sky-700">
                  PH
                </span>
              </span>
            </div>
          )}
        </Link>
      </div>

      {/* Navigation Links */}
      <div className={cn("flex-1 overflow-y-auto py-4 space-y-1.5", collapsed ? "px-2" : "px-3")}>
        {!collapsed && (
          <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-white/80">
            Core Modules
          </div>
        )}
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center gap-3 rounded-lg py-2.5 text-sm font-semibold transition-all duration-150 relative",
                isActive
                  ? "bg-white/25 text-white font-bold border border-white/35 shadow-xs"
                  : "text-white hover:bg-white/15 hover:text-white",
                collapsed ? "justify-center px-2" : "px-3"
              )}
            >
              <Icon
                className={cn(
                  "h-[18px] w-[18px] shrink-0 transition-colors text-white"
                )}
              />
              {!collapsed && (
                <div className="flex items-center justify-between flex-1 truncate">
                  <span className="truncate text-white">{item.title}</span>
                  {item.badge && (
                    <span
                      className={cn(
                        "text-[10px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider",
                        item.badge === "Live"
                          ? "bg-emerald-400/25 text-white border border-emerald-200/50"
                          : "bg-white/25 text-white border border-white/35"
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </div>
              )}
              {isActive && (
                <span className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r bg-white" />
              )}
            </Link>
          );
        })}
      </div>

      {/* Footer Info */}
      <div className="p-3 border-t border-white/15 bg-blue-900/30">
        {!collapsed ? (
          <div className="rounded-xl border border-white/20 bg-white/10 p-3 space-y-1">
            <div className="flex items-center gap-1.5 text-sm font-semibold text-white">
              <ShieldCheck className="h-4 w-4 text-white" />
              Philippine Feeds
            </div>
            <p className="text-xs text-white/90 leading-snug">
              Tracking viral Philippine social activity across Meta & TikTok creators.
            </p>
          </div>
        ) : (
          <div className="flex justify-center text-white" title="Philippine Social Engine">
            <ShieldCheck className="h-5 w-5" />
          </div>
        )}
      </div>
    </aside>
  );
}
