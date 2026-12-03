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
      md: "h-9 px-4 text-sm rounded-lg",
      lg: "h-11 px-6 text-base rounded-lg",
    }[size];

    const variantClasses = {
      primary:
        "bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white font-medium shadow-sm shadow-sky-500/25 transition-all active:scale-[0.98]",
      azure:
        "bg-sky-600 hover:bg-sky-500 text-white font-medium shadow-sm shadow-sky-600/30 transition-all active:scale-[0.98]",
      secondary:
        "bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 font-medium transition-colors",
      outline:
        "border border-slate-300 bg-white hover:bg-sky-50 hover:border-sky-300 text-slate-700 hover:text-sky-700 transition-colors",
      ghost:
        "text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors",
      danger:
        "bg-rose-600 hover:bg-rose-500 text-white font-medium transition-colors shadow-sm",
    }[variant];

    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium disabled:pointer-events-none disabled:opacity-50 outline-none focus-visible:ring-2 focus-visible:ring-sky-500",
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
