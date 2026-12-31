import Link from "next/link";
import {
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
import type { KpiId } from "@/constants/demoOverview";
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

const DETAIL_TONES = {
  positive: "text-success",
  neutral: "text-muted-foreground",
  attention: "text-warning",
} as const;

export interface CompactKpiItem {
  id: KpiId;
  label: string;
  value: string;
  detail: string;
  detailTone?: "positive" | "neutral" | "attention";
  href: string;
  progressPct?: number;
}

interface KpiGridProps {
  items: readonly CompactKpiItem[];
}

export function KpiGrid({ items }: KpiGridProps) {
  return (
    <section aria-label="Key metrics">
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => {
          const Icon = KPI_ICONS[item.id];
          return (
            <Link
              key={item.id}
              href={item.href}
              className="group flex h-full flex-col justify-between rounded-xl border border-border bg-surface p-4 transition-colors duration-150 hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
            >
              <div className="flex items-center gap-2">
                <Icon
                  className="h-3.5 w-3.5 shrink-0 text-subtle-foreground transition-colors group-hover:text-brand"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span className="truncate text-[12px] font-medium text-muted-foreground">
                  {item.label}
                </span>
              </div>

              <p className="mt-2.5 text-[28px] font-semibold leading-none tracking-[-0.02em] text-foreground tabular-nums">
                {item.value}
              </p>

              <div className="mt-2.5 space-y-1.5">
                {typeof item.progressPct === "number" ? (
                  <div
                    className="h-1 w-full overflow-hidden rounded-full bg-surface-muted"
                    aria-hidden="true"
                  >
                    <div
                      className="h-full rounded-full bg-brand transition-[width] duration-300"
                      style={{
                        width: `${Math.min(100, Math.max(0, item.progressPct))}%`,
                      }}
                    />
                  </div>
                ) : null}
                <p
                  className={cn(
                    "truncate text-xs tabular-nums",
                    DETAIL_TONES[item.detailTone ?? "neutral"],
                  )}
                >
                  {item.detail}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
