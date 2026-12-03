"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";

interface ToastNotificationProps {
  message: string | null;
  title?: string;
  duration?: number;
  onClose: () => void;
}

export function ToastNotification({
  message,
  title,
  duration = 3000,
  onClose,
}: ToastNotificationProps) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (!message) {
      setExiting(false);
      return;
    }

    setExiting(false);
    const exitDelay = Math.max(200, duration - 280);
    const exitTimer = setTimeout(() => setExiting(true), exitDelay);
    const closeTimer = setTimeout(() => onClose(), duration);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(closeTimer);
    };
  }, [message, duration, onClose]);

  if (!message) return null;

  return (
    <div
      className={`fixed top-4 right-4 z-50 w-full max-w-sm overflow-hidden rounded-lg border border-[#E5E9ED] bg-white shadow-md ${
        exiting ? "animate-toast-exit" : "animate-toast-enter"
      }`}
      role="status"
      aria-live="polite"
    >
      <div className="flex items-start gap-2.5 px-3.5 py-3">
        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#ECF7F2] text-[#16865B]">
          <CheckCircle2 className="h-3.5 w-3.5" />
        </div>
        <div className="flex-1 min-w-0">
          {title && (
            <p className="text-xs font-semibold text-[#182433] leading-tight mb-0.5">
              {title}
            </p>
          )}
          <p className="text-xs text-[#697586] leading-snug">
            {message}
          </p>
        </div>
      </div>

      {/* Clean 3-second countdown bar */}
      <div className="h-[2px] w-full bg-[#E5E9ED]">
        <div
          key={message}
          className="h-full bg-[#168C83] animate-toast-progress"
          style={{ animationDuration: `${duration}ms` }}
        />
      </div>
    </div>
  );
}
