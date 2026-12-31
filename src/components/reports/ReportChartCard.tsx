"use client";

import { Skeleton, SurfaceCard } from "@/components/ui";
import { useMounted } from "@/hooks";
import { cn } from "@/lib";

export const REPORT_AXIS_TICK_STYLE = {
  fill: "#6b7280",
  fontSize: 11,
};

export const REPORT_TOOLTIP_STYLE = {
  backgroundColor: "#ffffff",
  border: "1px solid #e5e7eb",
  borderRadius: "8px",
  boxShadow: "0 10px 28px rgba(17, 24, 39, 0.08)",
  fontSize: "12px",
  color: "#111827",
  padding: "8px 12px",
};

interface ReportChartCardProps {
  title: string;
  subtitle?: string;
  rightMeta?: React.ReactNode;
  isEmpty?: boolean;
  emptyMessage?: string;
  heightClass?: string;
  className?: string;
  children: React.ReactNode;
}

export function ReportChartCard({
  title,
  subtitle,
  rightMeta,
  isEmpty = false,
  emptyMessage = "No matching records.",
  heightClass = "h-[230px]",
  className,
  children,
}: ReportChartCardProps) {
  const mounted = useMounted();

  return (
    <SurfaceCard
      className={cn(
        "border-border/80 bg-surface p-5 shadow-none print-break-inside-avoid",
        className,
      )}
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-medium text-foreground">{title}</h3>
          {subtitle ? (
            <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>
          ) : null}
        </div>
        {rightMeta ? (
          <div className="shrink-0 text-xs font-medium text-muted-foreground tabular-nums">
            {rightMeta}
          </div>
        ) : null}
      </div>

      {!mounted ? (
        <div className={cn("flex flex-col justify-end gap-3 pt-4", heightClass)}>
          <div className="flex h-full items-end gap-2">
            {[38, 56, 46, 72, 60, 82].map((_, idx) => (
              <Skeleton key={idx} className="flex-1 rounded-t-md" />
            ))}
          </div>
          <Skeleton className="h-3 w-full" />
        </div>
      ) : isEmpty ? (
        <div
          className={cn(
            "flex items-center justify-center rounded-lg border border-dashed border-border/80 bg-surface-muted/40 px-4 text-center text-xs text-muted-foreground",
            heightClass,
          )}
        >
          {emptyMessage}
        </div>
      ) : (
        <div className={cn("w-full", heightClass)}>{children}</div>
      )}
    </SurfaceCard>
  );
}
