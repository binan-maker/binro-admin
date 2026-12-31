import { Info } from "lucide-react";
import { cn } from "@/lib";

interface SettingsNoticeProps {
  children: React.ReactNode;
  tone?: "neutral" | "brand" | "warning";
  className?: string;
}

export function SettingsNotice({
  children,
  tone = "neutral",
  className,
}: SettingsNoticeProps) {
  return (
    <div
      className={cn(
        "flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-xs leading-relaxed",
        tone === "brand" &&
          "border-brand-border bg-brand-subtle text-foreground",
        tone === "warning" &&
          "border-warning-border bg-warning-subtle text-foreground",
        tone === "neutral" &&
          "border-border bg-surface-muted/60 text-muted-foreground",
        className,
      )}
    >
      <Info
        className={cn(
          "mt-0.5 h-3.5 w-3.5 shrink-0",
          tone === "brand" && "text-brand",
          tone === "warning" && "text-warning",
          tone === "neutral" && "text-subtle-foreground",
        )}
        aria-hidden="true"
      />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
