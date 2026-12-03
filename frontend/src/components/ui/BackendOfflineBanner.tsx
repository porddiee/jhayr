"use client";

import React from "react";
import { WifiOff, RefreshCw } from "lucide-react";
import { Button } from "./Button";
import { cn } from "@/lib/utils";

interface BackendOfflineBannerProps {
  visible: boolean;
  retrying?: boolean;
  onRetry: () => void;
}

export function BackendOfflineBanner({
  visible,
  retrying = false,
  onRetry,
}: BackendOfflineBannerProps) {
  if (!visible) return null;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-2.5 text-xs text-amber-950 shadow-2xs">
      <div className="flex items-center gap-2">
        <WifiOff className="h-4 w-4 text-amber-600 shrink-0" />
        <span className="font-medium">
          <strong className="font-bold">Backend Offline:</strong> Showing cached fallback data instead of live RSS feeds (<code className="text-[11px] font-mono bg-amber-100/80 px-1 rounded">:8000</code> unreachable).
        </span>
      </div>
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={onRetry}
        disabled={retrying}
        className="h-7 px-2.5 text-xs font-bold border-amber-300 bg-white text-amber-900 hover:bg-amber-100 shrink-0"
      >
        <RefreshCw className={cn("h-3 w-3 mr-1", retrying && "animate-spin")} />
        {retrying ? "Retrying..." : "Retry Connection"}
      </Button>
    </div>
  );
}
