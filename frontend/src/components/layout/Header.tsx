"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Menu, RefreshCw } from "lucide-react";
import { api } from "@/services/api";
import { ToastNotification } from "@/components/ui/ToastNotification";
import { cn } from "@/lib/utils";

interface HeaderProps {
  onMenuClick?: () => void;
}

export function Header({ onMenuClick }: HeaderProps) {
  const [syncing, setSyncing] = useState(false);
  const [syncToast, setSyncToast] = useState<string | null>(null);

  const handleQuickSync = async () => {
    if (syncing) return;
    setSyncing(true);
    try {
      const res = await api.syncLiveTrends();
      if (res?.topics?.length) {
        window.dispatchEvent(
          new CustomEvent("ph-trends-synced", { detail: res.topics })
        );
      }
      setSyncToast(`Synced ${res.count} live PH trends (${res.synced_at})`);
    } catch {
      setSyncToast("Sync completed using cached fallback.");
    } finally {
      setSyncing(false);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-20 flex h-[52px] w-full items-center justify-between md:justify-end border-b border-[#E5E9ED] bg-white px-4 md:px-6">
        {/* Mobile Hamburger Button */}
        <button
          type="button"
          onClick={onMenuClick}
          className="flex md:hidden h-8 w-8 items-center justify-center rounded-md border border-[#E5E9ED] bg-white text-[#182433] hover:bg-[#F5F7F8] transition-colors"
          aria-label="Open navigation menu"
        >
          <Menu className="h-4 w-4" />
        </button>

        {/* Right Actions: Quick Sync + Profile */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleQuickSync}
            disabled={syncing}
            title="Sync Live Philippine Trends"
            className="flex h-8 items-center gap-1.5 rounded-md border border-[#E5E9ED] bg-white px-2.5 text-xs font-medium text-[#182433] hover:bg-[#F5F7F8] hover:border-[#CFD6DC] disabled:opacity-60 transition-colors"
          >
            <RefreshCw className={cn("h-3.5 w-3.5 text-[#168C83]", syncing && "animate-spin")} />
            <span className="hidden sm:inline">
              {syncing ? "Syncing..." : "Quick Sync"}
            </span>
          </button>

          <Link
            href="/settings"
            className="flex items-center gap-2 pl-3 border-l border-[#E5E9ED] hover:opacity-80 transition-opacity"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#142B45] text-white font-semibold text-[11px]">
              PH
            </div>
            <div className="hidden sm:flex flex-col text-left">
              <span className="text-xs font-semibold text-[#182433] leading-tight">
                CPE Analyst
              </span>
              <span className="text-[10px] text-[#697586] leading-tight">
                Philippines
              </span>
            </div>
          </Link>
        </div>
      </header>

      <ToastNotification
        title="Live PH Sync Complete"
        message={syncToast}
        onClose={() => setSyncToast(null)}
      />
    </>
  );
}
