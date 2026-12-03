import * as React from "react";
import { cn } from "@/lib/utils";

export type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement>;

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <select
        className={cn(
          "flex h-9 w-full rounded-md border border-[#E5E9ED] bg-white px-3 py-1 text-xs font-medium text-[#182433] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#168C83]/20 focus-visible:border-[#168C83] disabled:cursor-not-allowed disabled:opacity-50 [&>option]:bg-white [&>option]:text-[#182433] [&>option]:font-medium",
          className
        )}
        ref={ref}
        {...props}
      >
        {children}
      </select>
    );
  }
);
Select.displayName = "Select";
