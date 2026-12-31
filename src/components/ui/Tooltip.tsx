"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib";

interface TooltipProps {
  label: string;
  children: React.ReactNode;
  side?: "right" | "top" | "bottom";
  disabled?: boolean;
  className?: string;
}

interface Coordinates {
  top: number;
  left: number;
}

export function Tooltip({
  label,
  children,
  side = "right",
  disabled = false,
  className,
}: TooltipProps) {
  const triggerRef = useRef<HTMLSpanElement>(null);
  const [coords, setCoords] = useState<Coordinates | null>(null);

  if (disabled) return <>{children}</>;

  const show = () => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();

    if (side === "right") {
      setCoords({ top: rect.top + rect.height / 2, left: rect.right + 10 });
    } else if (side === "top") {
      setCoords({ top: rect.top - 8, left: rect.left + rect.width / 2 });
    } else {
      setCoords({ top: rect.bottom + 8, left: rect.left + rect.width / 2 });
    }
  };

  const hide = () => setCoords(null);

  const transformClass =
    side === "right"
      ? "-translate-y-1/2"
      : side === "top"
        ? "-translate-x-1/2 -translate-y-full"
        : "-translate-x-1/2";

  return (
    <span
      ref={triggerRef}
      className={cn("inline-flex", className)}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      {children}
      {coords ? (
        <span
          role="tooltip"
          style={{ top: coords.top, left: coords.left }}
          className={cn(
            "pointer-events-none fixed z-[70] whitespace-nowrap rounded-md border border-border bg-surface px-2.5 py-1 text-xs font-medium text-foreground shadow-[var(--shadow-popover)]",
            transformClass,
          )}
        >
          {label}
        </span>
      ) : null}
    </span>
  );
}
