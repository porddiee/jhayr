import React from "react";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: string;
  description: string;
  badge?: string;
  badgeTone?: "live" | "warning" | "neutral";
  children?: React.ReactNode;
}

export function PageHeader({
  title,
  description,
  badge,
  badgeTone = "neutral",
  children,
}: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-3 pb-4 mb-4 border-b border-[#E5E9ED] lg:flex-row lg:items-end lg:justify-between">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-xl font-semibold tracking-tight text-[#182433]">
            {title}
          </h1>
          {badge && (
            <span className="inline-flex items-center gap-1.5 rounded border border-[#E5E9ED] bg-white px-2 py-0.5 text-[11px] font-medium text-[#697586] tabular-nums">
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  badgeTone === "live" && "bg-[#168C83]",
                  badgeTone === "warning" && "bg-[#C28A35]",
                  badgeTone === "neutral" && "bg-[#697586]"
                )}
              />
              {badge}
            </span>
          )}
        </div>
        <p className="text-[13px] text-[#697586] max-w-2xl leading-relaxed">
          {description}
        </p>
      </div>

      {children && (
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {children}
        </div>
      )}
    </div>
  );
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function SampleDataBanner(_props: {
  message?: string;
}) {
  return null;
}
