import React from "react";
import { Badge } from "../ui/Badge";

interface PageHeaderProps {
  title: string;
  description: string;
  badge?: string;
  children?: React.ReactNode;
}

export function PageHeader({
  title,
  description,
  badge,
  children,
}: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 pb-6 md:flex-row md:items-center md:justify-between border-b border-slate-200 mb-6">
      <div className="space-y-1">
        <div className="flex items-center gap-2.5">
          <h1 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900">
            {title}
          </h1>
          {badge && (
            <Badge variant="azure">
              {badge}
            </Badge>
          )}
        </div>
        <p className="text-xs md:text-sm text-slate-600 font-medium max-w-3xl">
          {description}
        </p>
      </div>

      {children && (
        <div className="flex flex-wrap items-center gap-2.5">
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
