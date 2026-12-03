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
    default: "bg-[#F5F7F8] text-[#182433] border-[#E5E9ED]",
    azure: "bg-[#EEF6F6] text-[#168C83] border-[#C8E3E0] font-semibold",
    emerging: "bg-[#EEF6F6] text-[#168C83] border-[#C8E3E0] font-medium",
    growing: "bg-[#ECF7F2] text-[#16865B] border-[#C3E5D5] font-medium",
    stable: "bg-[#FDF7EB] text-[#C28A35] border-[#EFE0BC] font-medium",
    declining: "bg-[#FDF0F0] text-[#D44D4D] border-[#F2CBCB] font-medium",
    positive: "bg-[#ECF7F2] text-[#16865B] border-[#C3E5D5] font-medium",
    negative: "bg-[#FDF0F0] text-[#D44D4D] border-[#F2CBCB] font-medium",
    neutral: "bg-[#F5F7F8] text-[#697586] border-[#E5E9ED]",
    high: "bg-[#142B45] text-white border-[#142B45] font-semibold",
    moderate: "bg-[#EEF6F6] text-[#168C83] border-[#C8E3E0] font-medium",
    low: "bg-[#F5F7F8] text-[#697586] border-[#E5E9ED]",
    outline: "border-[#E5E9ED] text-[#697586] bg-white",
  }[variant];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] border tracking-normal transition-colors",
        variantStyles,
        className
      )}
      {...props}
    />
  );
}
