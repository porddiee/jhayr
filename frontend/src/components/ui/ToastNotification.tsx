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
      className={`fixed top-5 right-5 z-50 w-full max-w-sm overflow-hidden rounded-xl border border-emerald-200/90 bg-white/95 backdrop-blur-md shadow-[0_12px_32px_-8px_rgba(2,132,199,0.22),0_4px_12px_-2px_rgba(16,185,129,0.18)] ${
        exiting ? "animate-toast-exit" : "animate-toast-enter"
      }`}
      role="status"
      aria-live="polite"
    >
      <div className="flex items-start gap-3 px-4 py-3.5">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 ring-4 ring-emerald-50">
          <CheckCircle2 className="h-4 w-4" />
        </div>
        <div className="flex-1 min-w-0 pt-0.5">
          {title && (
            <p className="text-xs font-bold text-slate-900 leading-tight mb-0.5">
              {title}
            </p>
          )}
          <p className="text-xs font-medium text-slate-700 leading-snug">
            {message}
          </p>
        </div>
      </div>

      {/* Smooth 3-second countdown bar */}
      <div className="h-1 w-full bg-emerald-100/70">
        <div
          key={message}
          className="h-full bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500 animate-toast-progress"
          style={{ animationDuration: `${duration}ms` }}
        />
      </div>
    </div>
  );
}
