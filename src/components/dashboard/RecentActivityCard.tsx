import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CreditCard,
  Home,
  LifeBuoy,
  Receipt,
  Upload,
  type LucideIcon,
} from "lucide-react";
import {
  DEMO_RECENT_ACTIVITY,
  type ActivityType,
} from "@/constants/demoOverview";
import { StatusTag, SurfaceCard } from "@/components/ui";

const ACTIVITY_ICONS: Record<ActivityType, LucideIcon> = {
  customer: Building2,
  property: Home,
  tenant_import: Upload,
  subscription: CreditCard,
  payment: Receipt,
  ticket: LifeBuoy,
};

export function RecentActivityCard() {
  return (
    <SurfaceCard
      padded={false}
      className="flex flex-col overflow-hidden bg-surface"
    >
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div>
          <h2 className="text-sm font-semibold text-foreground">
            Recent Activity
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Sample timeline of recent platform events
          </p>
        </div>
        <Link
          href="/activity-logs"
          className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-medium text-brand transition-opacity hover:opacity-80"
        >
          View All
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      <ul className="divide-y divide-border">
        {DEMO_RECENT_ACTIVITY.map((entry) => {
          const Icon = ACTIVITY_ICONS[entry.type];
          return (
            <li
              key={entry.id}
              className="flex items-start justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-surface-muted/60"
            >
              <div className="flex min-w-0 items-start gap-3">
                <span
                  className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground"
                  aria-hidden="true"
                >
                  <Icon className="h-4 w-4" strokeWidth={1.75} />
                </span>
                <div className="min-w-0 space-y-0.5">
                  <p className="text-sm font-medium text-foreground">
                    {entry.description}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {entry.entityName}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 flex-col items-end gap-1">
                <StatusTag variant={entry.variant}>
                  {entry.statusLabel}
                </StatusTag>
                <span className="font-mono text-[11px] text-subtle-foreground tabular-nums">
                  {entry.timestamp}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </SurfaceCard>
  );
}
