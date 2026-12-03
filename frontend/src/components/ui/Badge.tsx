import * as React from "react";
import { cn } from "@/lib/utils";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?:
    | "default"
    | "emerging"
    | "growing"
    | "stable"
    | "declining"
    | "positive"
    | "negative"
    | "neutral"
    | "high"
    | "moderate"
    | "low"
    | "azure"
    | "outline";
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  const variantStyles = {
    default: "bg-slate-100 text-slate-700 border-slate-200",
    azure: "bg-sky-50 text-sky-700 border-sky-200 font-semibold",
    emerging: "bg-sky-50 text-sky-700 border-sky-300 font-medium",
    growing: "bg-emerald-50 text-emerald-700 border-emerald-300 font-medium",
    stable: "bg-amber-50 text-amber-700 border-amber-300 font-medium",
    declining: "bg-rose-50 text-rose-700 border-rose-300 font-medium",
    positive: "bg-emerald-50 text-emerald-700 border-emerald-200 font-medium",
    negative: "bg-rose-50 text-rose-700 border-rose-200 font-medium",
    neutral: "bg-slate-100 text-slate-600 border-slate-200",
    high: "bg-sky-100 text-sky-800 border-sky-300 font-bold",
    moderate: "bg-blue-50 text-blue-700 border-blue-200 font-medium",
    low: "bg-slate-100 text-slate-500 border-slate-200",
    outline: "border-slate-300 text-slate-600 hover:text-slate-900 bg-white",
  }[variant];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs border tracking-wide transition-colors",
        variantStyles,
        className
      )}
      {...props}
    />
  );
}
