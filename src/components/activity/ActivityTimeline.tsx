"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  Building2,
  CreditCard,
  History,
  IndianRupee,
  LifeBuoy,
  ShieldAlert,
  UserCheck,
  UserCog,
  Users,
} from "lucide-react";
import type {
  ActivityLogRecord,
  ActivityModuleKey,
  AdminUserRecord,
} from "@/types";
import { EmptyState, Select, StatusTag, SurfaceCard } from "@/components/ui";
import {
  ACTIVITY_ACTION_TYPE_LABELS,
  ACTIVITY_ACTION_TYPE_VARIANTS,
  ACTIVITY_MODULE_LABELS,
  ACTIVITY_MODULE_OPTIONS,
  cn,
  formatTicketDateTime,
  getActivityEntityHref,
} from "@/lib";

interface ActivityTimelineProps {
  logs: readonly ActivityLogRecord[];
  adminUsers: readonly AdminUserRecord[];
  onInspect: (entry: ActivityLogRecord) => void;
}

function getTimelineIcon(entry: ActivityLogRecord) {
  if (entry.severity === "financial") return IndianRupee;
  if (entry.severity === "security") return ShieldAlert;
  switch (entry.module) {
    case "customers":
      return Users;
    case "properties":
    case "rooms-beds":
      return Building2;
    case "tenants":
    case "onboarding":
      return UserCheck;
    case "subscriptions":
    case "payments":
      return CreditCard;
    case "support":
      return LifeBuoy;
    case "admin-users":
      return UserCog;
    default:
      return Activity;
  }
}

export function ActivityTimeline({
  logs,
  adminUsers,
  onInspect,
}: ActivityTimelineProps) {
  const [moduleFilter, setModuleFilter] = useState<"" | ActivityModuleKey>("");
  const [actorFilter, setActorFilter] = useState("");

  const visibleLogs = useMemo(() => {
    return [...logs]
      .filter((entry) => {
        if (moduleFilter && entry.module !== moduleFilter) return false;
        if (actorFilter && entry.actorAdminId !== actorFilter) return false;
        return true;
      })
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }, [logs, moduleFilter, actorFilter]);

  return (
    <div className="space-y-4">
      <SurfaceCard className="bg-surface p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:max-w-xl">
          <Select
            aria-label="Filter timeline by module"
            value={moduleFilter}
            options={ACTIVITY_MODULE_OPTIONS}
            onChange={(e) =>
              setModuleFilter(e.target.value as "" | ActivityModuleKey)
            }
          />
          <Select
            aria-label="Filter timeline by admin user"
            value={actorFilter}
            options={[
              { value: "", label: "All Admin Users" },
              ...adminUsers.map((u) => ({ value: u.id, label: u.name })),
            ]}
            onChange={(e) => setActorFilter(e.target.value)}
          />
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-brand" />
            Standard Update
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-warning" />
            Financial Action
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-error" />
            Security &amp; Permissions
          </span>
        </div>
      </SurfaceCard>

      <SurfaceCard className="bg-surface p-5">
        {visibleLogs.length === 0 ? (
          <EmptyState
            icon={History}
            title="No timeline entries match these filters"
            description="Try selecting All Modules or All Admin Users to view the full chronological timeline."
          />
        ) : (
          <ol className="relative space-y-5 border-l border-border pl-6">
            {visibleLogs.map((entry) => {
              const Icon = getTimelineIcon(entry);
              const href = getActivityEntityHref(entry);
              const isFinancial = entry.severity === "financial";
              const isSecurity = entry.severity === "security";

              return (
                <li key={entry.id} className="relative">
                  <span
                    className={cn(
                      "absolute -left-[37px] top-1 flex h-7 w-7 items-center justify-center rounded-full border bg-surface",
                      isFinancial
                        ? "border-warning-border bg-warning-subtle text-warning"
                        : isSecurity
                          ? "border-error-border bg-error-subtle text-error"
                          : "border-brand-border bg-brand-subtle text-brand",
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>

                  <div
                    className={cn(
                      "rounded-xl border p-4 transition-colors hover:bg-surface-muted/30",
                      isFinancial
                        ? "border-warning-border/70 border-l-4 border-l-warning bg-surface"
                        : isSecurity
                          ? "border-error-border/70 border-l-4 border-l-error bg-surface"
                          : "border-border bg-surface",
                    )}
                  >
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[11px] font-semibold text-brand">
                            {entry.id}
                          </span>
                          <span className="text-sm font-semibold text-foreground">
                            {entry.action}
                          </span>
                          <StatusTag
                            variant={
                              ACTIVITY_ACTION_TYPE_VARIANTS[entry.actionType]
                            }
                          >
                            {ACTIVITY_ACTION_TYPE_LABELS[entry.actionType]}
                          </StatusTag>
                        </div>
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          {entry.description}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-[11px] text-subtle-foreground tabular-nums">
                        {formatTicketDateTime(entry.timestamp)}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span>
                          By{" "}
                          <Link
                            href={`/admin-users/${entry.actorAdminId}`}
                            className="font-medium text-foreground hover:text-brand hover:underline"
                          >
                            {entry.actorName}
                          </Link>
                        </span>
                        <span>·</span>
                        <span>{ACTIVITY_MODULE_LABELS[entry.module]}</span>
                        <span>·</span>
                        <span>
                          Record:{" "}
                          {href ? (
                            <Link
                              href={href}
                              className="font-medium text-brand hover:underline"
                            >
                              {entry.entityLabel}
                            </Link>
                          ) : (
                            <span className="font-medium text-foreground">
                              {entry.entityLabel}
                            </span>
                          )}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onInspect(entry)}
                        className="font-medium text-brand hover:underline"
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </SurfaceCard>
    </div>
  );
}
