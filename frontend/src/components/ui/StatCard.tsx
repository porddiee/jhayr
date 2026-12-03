import * as React from "react";
import { cn } from "@/lib/utils";
import { LucideIcon, ArrowUpRight, ArrowDownRight } from "lucide-react";

interface StatCardProps {
  title: string;
  value: React.ReactNode;
  change?: number;
  changeLabel?: string;
  subtitle?: string;
  icon: LucideIcon;
  badge?: string;
  className?: string;
}

export function StatCard({
  title,
  value,
  change,
  changeLabel = "vs last period",
  subtitle,
  icon: Icon,
  badge,
  className,
}: StatCardProps) {
  const isPositive = change !== undefined && change >= 0;

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-lg border border-[#E5E9ED] bg-white p-4 transition-colors duration-150 hover:border-[#CFD6DC]",
        className
      )}
    >
      <div className="flex items-center justify-between pb-1.5">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#697586]">
          {title}
        </span>
        <Icon className="h-4 w-4 text-[#697586]" />
      </div>

      <div className="flex items-baseline gap-2">
        <span className="text-xl font-semibold tracking-tight text-[#182433] font-mono tabular-nums">
          {value}
        </span>
        {badge && (
          <span className="text-[11px] font-medium px-1.5 py-0.5 rounded bg-[#EEF6F6] text-[#168C83] border border-[#C8E3E0]">
            {badge}
          </span>
        )}
      </div>

      <div className="mt-2 flex items-center text-xs">
        {change !== undefined && (
          <span
            className={cn(
              "inline-flex items-center font-mono font-medium mr-1.5 tabular-nums",
              isPositive ? "text-[#16865B]" : "text-[#D44D4D]"
            )}
          >
            {isPositive ? (
              <ArrowUpRight className="h-3.5 w-3.5 mr-0.5" />
            ) : (
              <ArrowDownRight className="h-3.5 w-3.5 mr-0.5" />
            )}
            {Math.abs(change)}%
          </span>
        )}
        <span className="text-[#697586]">{subtitle || changeLabel}</span>
      </div>
    </div>
  );
}
