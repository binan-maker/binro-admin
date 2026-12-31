"use client";

import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BedDouble,
  Building2,
  CreditCard,
  Home,
  LifeBuoy,
  Receipt,
  Settings,
  ShieldCheck,
  UserPlus,
  Users,
  type LucideIcon,
} from "lucide-react";
import { useCustomers } from "@/components/customers";
import { StatusTag, SurfaceCard } from "@/components/ui";
import {
  ACTIVITY_ACTION_TYPE_LABELS,
  ACTIVITY_ACTION_TYPE_VARIANTS,
  formatDateTimeWithSettings,
  getActivityEntityHref,
} from "@/lib";
import type { ActivityModuleKey } from "@/types";

const MODULE_ICONS: Record<ActivityModuleKey, LucideIcon> = {
  customers: Building2,
  properties: Home,
  "rooms-beds": BedDouble,
  tenants: Users,
  onboarding: UserPlus,
  subscriptions: CreditCard,
  payments: Receipt,
  support: LifeBuoy,
  "admin-users": ShieldCheck,
  "activity-logs": Activity,
  settings: Settings,
};

export function RecentActivityCard() {
  const { activityLogs, settings } = useCustomers();
  const recentEntries = activityLogs.slice(0, 5);

  return (
    <SurfaceCard
      padded={false}
      className="flex flex-col overflow-hidden bg-surface"
    >
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3.5">
        <h2 className="text-sm font-semibold text-foreground">
          Recent Activity
        </h2>
        <Link
          href="/activity-logs"
          className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-medium text-brand transition-opacity hover:opacity-80"
        >
          View all
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      {recentEntries.length === 0 ? (
        <div className="px-5 py-10 text-center text-xs text-muted-foreground">
          No activity recorded yet.
        </div>
      ) : (
        <ul className="divide-y divide-border">
          {recentEntries.map((entry) => {
            const Icon = MODULE_ICONS[entry.module] ?? Activity;
            const href = getActivityEntityHref(entry);
            const rowContent = (
              <>
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground"
                    aria-hidden="true"
                  >
                    <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {entry.action}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {entry.entityLabel}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col items-end gap-1">
                  <StatusTag
                    variant={ACTIVITY_ACTION_TYPE_VARIANTS[entry.actionType]}
                  >
                    {ACTIVITY_ACTION_TYPE_LABELS[entry.actionType]}
                  </StatusTag>
                  <span className="font-mono text-[11px] text-subtle-foreground tabular-nums">
                    {formatDateTimeWithSettings(
                      entry.timestamp,
                      settings.regional,
                    )}
                  </span>
                </div>
              </>
            );

            return (
              <li key={entry.id}>
                {href ? (
                  <Link
                    href={href}
                    className="flex items-center justify-between gap-3 px-5 py-3 transition-colors hover:bg-surface-muted/60"
                  >
                    {rowContent}
                  </Link>
                ) : (
                  <div className="flex items-center justify-between gap-3 px-5 py-3">
                    {rowContent}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </SurfaceCard>
  );
}
