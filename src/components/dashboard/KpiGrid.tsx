import Link from "next/link";
import {
  ArrowUpRight,
  BedDouble,
  Building2,
  CreditCard,
  Home,
  IndianRupee,
  LifeBuoy,
  Receipt,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { DemoKpiItem, KpiId } from "@/constants/demoOverview";
import { SurfaceCard } from "@/components/ui";
import { cn } from "@/lib";

const KPI_ICONS: Record<KpiId, LucideIcon> = {
  properties: Home,
  customers: Building2,
  tenants: Users,
  beds: BedDouble,
  revenue: IndianRupee,
  subscriptions: CreditCard,
  "pending-payments": Receipt,
  tickets: LifeBuoy,
};

const TREND_CLASSES = {
  positive: "text-success",
  neutral: "text-muted-foreground",
  attention: "text-warning",
} as const;

interface KpiGridProps {
  items: readonly DemoKpiItem[];
  rangeLabel: string;
}

export function KpiGrid({ items, rangeLabel }: KpiGridProps) {
  return (
    <section aria-label="Platform key metrics" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold tracking-tight text-foreground">
          Key Metrics
        </h2>
        <span className="text-xs text-muted-foreground">
          {rangeLabel} · Sample data only
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {items.map((item) => {
          const Icon = KPI_ICONS[item.id];
          return (
            <Link
              key={item.id}
              href={item.href}
              className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
            >
              <SurfaceCard className="flex h-full flex-col justify-between bg-surface transition-colors duration-150 group-hover:border-border-strong">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-[13px] font-medium text-muted-foreground">
                      {item.label}
                    </span>
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground transition-colors group-hover:border-brand-border group-hover:bg-brand-subtle group-hover:text-brand"
                      aria-hidden="true"
                    >
                      <Icon className="h-4 w-4" strokeWidth={1.75} />
                    </span>
                  </div>

                  <div className="mt-3 flex items-baseline justify-between gap-2">
                    <p className="text-[26px] font-semibold leading-none tracking-tight text-foreground tabular-nums">
                      {item.value}
                    </p>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-subtle-foreground opacity-0 transition-opacity duration-150 group-hover:opacity-100"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <div className="mt-3 space-y-1 border-t border-border/70 pt-2.5">
                  <p className="text-xs leading-snug text-muted-foreground">
                    {item.description}
                  </p>
                  {item.trend ? (
                    <p
                      className={cn(
                        "text-[11px] font-medium tabular-nums",
                        TREND_CLASSES[item.trendTone ?? "neutral"],
                      )}
                    >
                      {item.trend}
                    </p>
                  ) : null}
                </div>
              </SurfaceCard>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
