import React from "react";

export function LoadingSpinner({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const sizeClass = {
    sm: "h-4 w-4 border-2",
    md: "h-6 w-6 border-2",
    lg: "h-10 w-10 border-3",
  }[size];

  return (
    <div
      className={`animate-spin rounded-full border-brand-500 border-t-transparent ${sizeClass}`}
      role="status"
    >
      <span className="sr-only">Loading...</span>
    </div>
  );
}

export function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`animate-pulse rounded-md bg-surface-secondary/70 ${className}`}
      {...props}
    />
  );
}
