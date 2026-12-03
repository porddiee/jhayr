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
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_GROUPS = [
  {
    label: "Intelligence",
    items: [
      { title: "Trends", href: "/trends", icon: Flame },
      { title: "Predictor", href: "/predictions", icon: TrendingUp },
      { title: "Explorer", href: "/explorer", icon: Compass },
      { title: "Overview", href: "/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    label: "Workspace",
    items: [
      { title: "Datasets", href: "/data-sources", icon: Database },
      { title: "Settings", href: "/settings", icon: Settings },
    ],
  },
];

interface SidebarProps {
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

export function Sidebar({ mobileOpen = false, onMobileClose }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(true);
  const pathname = usePathname();

  const renderContent = (isCollapsed: boolean, isMobile: boolean) => (
    <>
      {/* Brand Header */}
      <div
        className={cn(
          "flex h-[52px] items-center border-b border-white/10",
          isCollapsed ? "justify-center px-2" : "justify-between px-3.5"
        )}
      >
        <Link
          href="/trends"
          onClick={() => isMobile && onMobileClose?.()}
          className="flex items-center gap-2.5 overflow-hidden"
        >
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#168C83] text-white">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-4 w-4"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 16l4.5-4.5 3.5 3 7.5-7.5" />
              <path d="M15.5 7H19.5V11" />
            </svg>
          </div>
          {!isCollapsed && (
            <div className="flex items-baseline gap-1.5 truncate">
              <span className="text-[14px] font-semibold tracking-tight text-white">
                TrendPredict
              </span>
              <span className="text-[10px] font-semibold tracking-wider text-[#5EC2BA] uppercase">
                PH
              </span>
            </div>
          )}
        </Link>

        {isMobile && (
          <button
            type="button"
            onClick={onMobileClose}
            className="flex h-7 w-7 items-center justify-center rounded-md text-white/70 hover:bg-white/10 hover:text-white transition-colors"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Navigation Groups */}
      <nav className={cn("flex-1 overflow-y-auto py-3", isCollapsed ? "px-1.5" : "px-2.5")}>
        {NAV_GROUPS.map((group, groupIdx) => (
          <div
            key={group.label}
            className={cn(
              groupIdx > 0 && "mt-3 pt-3 border-t border-white/10"
            )}
          >
            {!isCollapsed && (
              <div className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-widest text-white/45">
                {group.label}
              </div>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => isMobile && onMobileClose?.()}
                    title={isCollapsed ? item.title : undefined}
                    className={cn(
                      "group relative flex items-center gap-2.5 rounded-md py-1.5 text-[13px] transition-colors duration-150",
                      isActive
                        ? "bg-white/[0.09] text-white font-medium"
                        : "text-white/70 hover:bg-white/[0.05] hover:text-white font-normal",
                      isCollapsed ? "justify-center px-2" : "px-2.5"
                    )}
                  >
                    {isActive && (
                      <span className="absolute left-0 top-1.5 bottom-1.5 w-[2.5px] rounded-r bg-[#168C83]" />
                    )}
                    <Icon
                      className={cn(
                        "h-4 w-4 shrink-0 transition-colors",
                        isActive ? "text-[#5EC2BA]" : "text-white/65 group-hover:text-white"
                      )}
                    />
                    {!isCollapsed && (
                      <span className="truncate">{item.title}</span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Subtle Footer */}
      <div className="border-t border-white/10 px-3 py-2.5">
        {!isCollapsed ? (
          <div className="flex items-center justify-between text-[11px] text-white/55">
            <span className="font-medium text-white/75">PH Intelligence</span>
            <span>FB · TT · IG</span>
          </div>
        ) : (
          <div className="flex justify-center">
            <span className="h-1.5 w-1.5 rounded-full bg-[#168C83]" title="PH Intelligence Active" />
          </div>
        )}
      </div>
    </>
  );

  return (
    <>
      {/* Desktop Hover-Expand Sidebar */}
      <aside
        onMouseEnter={() => setCollapsed(false)}
        onMouseLeave={() => setCollapsed(true)}
        className={cn(
          "hidden md:flex relative flex-col bg-[#142B45] text-white border-r border-[#0E2034] transition-[width] duration-200 ease-out z-30 select-none",
          collapsed ? "w-[60px]" : "w-56"
        )}
      >
        {renderContent(collapsed, false)}
      </aside>

      {/* Mobile Slide-Out Drawer */}
      <div
        className={cn(
          "fixed inset-0 z-50 md:hidden transition-opacity duration-200",
          mobileOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
        aria-hidden={!mobileOpen}
      >
        <div
          className="fixed inset-0 bg-[#142B45]/40 backdrop-blur-[1px]"
          onClick={onMobileClose}
        />
        <aside
          className={cn(
            "fixed inset-y-0 left-0 flex w-60 flex-col bg-[#142B45] text-white shadow-xl transition-transform duration-200 ease-out select-none",
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          {renderContent(false, true)}
        </aside>
      </div>
    </>
  );
}
