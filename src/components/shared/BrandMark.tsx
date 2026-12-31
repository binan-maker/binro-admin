import { Building2 } from "lucide-react";
import { APP_CONFIG } from "@/constants";
import { cn } from "@/lib";

interface BrandMarkProps {
  collapsed?: boolean;
  showAdminLabel?: boolean;
  appName?: string;
  logoLabel?: string;
  className?: string;
}

export function BrandMark({
  collapsed = false,
  showAdminLabel = true,
  appName,
  logoLabel,
  className,
}: BrandMarkProps) {
  const displayName = appName?.trim() || APP_CONFIG.name;
  const monogram = logoLabel?.trim().slice(0, 3).toUpperCase();

  return (
    <div
      className={cn(
        "inline-flex min-w-0 items-center gap-2.5",
        collapsed && "justify-center",
        className,
      )}
    >
      <span
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand text-[11px] font-semibold text-brand-foreground shadow-[var(--shadow-subtle)]"
        aria-hidden="true"
      >
        {monogram && monogram !== "BR" ? (
          monogram
        ) : (
          <Building2 className="h-4 w-4" strokeWidth={2} />
        )}
      </span>
      {!collapsed ? (
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate whitespace-nowrap text-[15px] font-semibold tracking-tight text-foreground">
            {displayName}
          </span>
          {showAdminLabel ? (
            <span className="hidden shrink-0 rounded border border-border bg-surface-muted px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground sm:inline-flex">
              {APP_CONFIG.roleLabel}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
