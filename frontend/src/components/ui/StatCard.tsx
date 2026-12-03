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
        "relative overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-all duration-200 hover:border-sky-300 hover:shadow-md",
        className
      )}
    >
      <div className="flex items-center justify-between pb-2">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
          {title}
        </span>
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-50 text-sky-600 border border-sky-200">
          <Icon className="h-4 w-4" />
        </div>
      </div>

      <div className="flex items-baseline gap-2">
        <span className="text-2xl font-bold tracking-tight text-slate-900">
          {value}
        </span>
        {badge && (
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
            {badge}
          </span>
        )}
      </div>

      <div className="mt-3 flex items-center text-xs">
        {change !== undefined && (
          <span
            className={cn(
              "inline-flex items-center font-semibold mr-1.5",
              isPositive ? "text-emerald-600" : "text-rose-600"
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
        <span className="text-slate-600 font-medium">{subtitle || changeLabel}</span>
      </div>
    </div>
  );
}
