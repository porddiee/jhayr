import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger" | "azure";
  size?: "sm" | "md" | "lg";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    const sizeClasses = {
      sm: "h-8 px-3 text-xs rounded-md",
      md: "h-9 px-3.5 text-xs rounded-md",
      lg: "h-10 px-5 text-sm rounded-md",
    }[size];

    const variantClasses = {
      primary:
        "bg-[#142B45] hover:bg-[#1C3A5C] text-white font-medium transition-colors",
      azure:
        "bg-[#168C83] hover:bg-[#12756E] text-white font-medium transition-colors",
      secondary:
        "bg-[#F5F7F8] hover:bg-[#EAEFF2] text-[#182433] border border-[#E5E9ED] font-medium transition-colors",
      outline:
        "border border-[#E5E9ED] bg-white hover:bg-[#F5F7F8] hover:border-[#CFD6DC] text-[#182433] transition-colors",
      ghost:
        "text-[#697586] hover:text-[#182433] hover:bg-[#F5F7F8] transition-colors",
      danger:
        "bg-[#D44D4D] hover:bg-[#BE3E3E] text-white font-medium transition-colors",
    }[variant];

    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-1.5 whitespace-nowrap font-medium disabled:pointer-events-none disabled:opacity-50 outline-none focus-visible:ring-2 focus-visible:ring-[#168C83]/40",
          sizeClasses,
          variantClasses,
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
