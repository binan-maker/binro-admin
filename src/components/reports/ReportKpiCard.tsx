import { cn } from "@/lib";
import { SurfaceCard } from "@/components/ui";

interface ReportKpiCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  tone?: "default" | "brand" | "success" | "warning" | "error";
  className?: string;
}

const VALUE_TONE_CLASSES = {
  default: "text-foreground",
  brand: "text-brand",
  success: "text-success",
  warning: "text-warning",
  error: "text-error",
} as const;

export function ReportKpiCard({
  label,
  value,
  sublabel,
  tone = "default",
  className,
}: ReportKpiCardProps) {
  return (
    <SurfaceCard
      className={cn(
        "border-border/80 bg-surface p-5 shadow-none print-break-inside-avoid",
        className,
      )}
    >
      <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p
        className={cn(
          "mt-2.5 text-[28px] font-semibold leading-none tracking-tight tabular-nums",
          VALUE_TONE_CLASSES[tone],
        )}
      >
        {value}
      </p>
      {sublabel ? (
        <p className="mt-2 text-xs text-subtle-foreground">{sublabel}</p>
      ) : null}
    </SurfaceCard>
  );
}
