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
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-md border border-[#E5D5B5] bg-[#FDF9F2] px-3.5 py-2 text-xs text-[#6B4A14]">
      <div className="flex items-center gap-2">
        <WifiOff className="h-3.5 w-3.5 text-[#C28A35] shrink-0" />
        <span className="font-medium">
          <strong className="font-semibold text-[#52380E]">Connection Warning:</strong>{" "}
          Live backend is unreachable. Displaying cached fallback data rather than real-time feeds.
        </span>
      </div>
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={onRetry}
        disabled={retrying}
        className="h-7 px-2.5 text-xs font-medium border-[#D9C39A] bg-white text-[#6B4A14] hover:bg-[#FAF2E4] shrink-0"
      >
        <RefreshCw className={cn("h-3 w-3 mr-1.5 text-[#C28A35]", retrying && "animate-spin")} />
        {retrying ? "Retrying..." : "Retry"}
      </Button>
    </div>
  );
}
