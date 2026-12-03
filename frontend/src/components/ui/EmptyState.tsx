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
    <div className="flex flex-col items-center justify-center rounded-md border border-dashed border-[#CFD6DC] bg-[#F5F7F8]/60 p-10 text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-md bg-white text-[#168C83] border border-[#E5E9ED] mb-3">
        {icon || <FolderSearch className="h-5 w-5 text-[#168C83]" />}
      </div>
      <h3 className="text-sm font-semibold text-[#182433]">{title}</h3>
      <p className="mt-1 text-xs text-[#697586] max-w-sm leading-relaxed">{description}</p>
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
