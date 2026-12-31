"use client";

import { CheckCircle2, X } from "lucide-react";

interface ToastBannerProps {
  message: string | null;
  onDismiss: () => void;
}

export function ToastBanner({ message, onDismiss }: ToastBannerProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[60] flex max-w-sm items-center gap-3 rounded-xl border border-success-border bg-surface px-4 py-3 text-sm text-foreground shadow-[var(--shadow-popover)]"
    >
      <CheckCircle2
        className="h-4 w-4 shrink-0 text-success"
        aria-hidden="true"
      />
      <span className="min-w-0 flex-1 text-xs font-medium leading-snug text-foreground">
        {message}
      </span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-subtle-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
