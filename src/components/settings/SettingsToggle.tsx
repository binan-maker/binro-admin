"use client";

import { useId } from "react";
import { cn } from "@/lib";

interface SettingsToggleProps {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  badge?: React.ReactNode;
}

export function SettingsToggle({
  label,
  description,
  checked,
  onChange,
  disabled = false,
  badge,
}: SettingsToggleProps) {
  const id = useId();

  return (
    <div className="flex items-start justify-between gap-4 py-3.5 first:pt-1 last:pb-1">
      <div className="min-w-0 space-y-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <label
            htmlFor={id}
            className={cn(
              "text-sm font-medium text-foreground",
              disabled ? "cursor-not-allowed opacity-70" : "cursor-pointer",
            )}
          >
            {label}
          </label>
          {badge}
        </div>
        {description ? (
          <p className="text-xs leading-relaxed text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>

      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative mt-0.5 inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30 focus-visible:ring-offset-1",
          checked
            ? "border-brand bg-brand"
            : "border-border-strong bg-surface-muted",
          disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
        )}
      >
        <span
          className={cn(
            "inline-block h-3.5 w-3.5 rounded-full bg-surface shadow-sm transition-transform duration-150",
            checked ? "translate-x-[18px]" : "translate-x-0.5",
          )}
          aria-hidden="true"
        />
      </button>
    </div>
  );
}
