import React from "react";
import { FolderSearch } from "lucide-react";
import { Button } from "./Button";

interface EmptyStateProps {
  title?: string;
  description?: string;
  actionText?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}

export function EmptyState({
  title = "No data found",
  description = "There are no records matching your selected filters or criteria.",
  actionText,
  onAction,
  icon,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-slate-600 border border-slate-200 mb-4 shadow-xs">
        {icon || <FolderSearch className="h-6 w-6 text-sky-600" />}
      </div>
      <h3 className="text-sm font-bold text-slate-900">{title}</h3>
      <p className="mt-1 text-xs text-slate-600 max-w-sm font-medium">{description}</p>
      {actionText && onAction && (
        <Button
          variant="outline"
          size="sm"
          className="mt-4"
          onClick={onAction}
        >
          {actionText}
        </Button>
      )}
    </div>
  );
}
