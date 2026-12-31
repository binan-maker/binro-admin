"use client";

import { useState } from "react";
import Link from "next/link";
import { History, Info } from "lucide-react";
import type { AdminActivityCategory } from "@/types";
import { useCustomers } from "@/components/customers";
import { EmptyState, SearchInput, Select, StatusTag, SurfaceCard } from "@/components/ui";
import {
  ADMIN_ACTIVITY_LABELS,
  ADMIN_ACTIVITY_VARIANTS,
  formatTicketDateTime,
} from "@/lib";

const CATEGORY_OPTIONS = [
  { value: "", label: "All Activity Types" },
  ...(Object.keys(ADMIN_ACTIVITY_LABELS) as AdminActivityCategory[]).map((k) => ({
    value: k,
    label: ADMIN_ACTIVITY_LABELS[k],
  })),
];

export function AdminActivityTab() {
  const { adminActivities, adminUsers } = useCustomers();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"" | AdminActivityCategory>("");
  const [actorFilter, setActorFilter] = useState("");

  const filtered = adminActivities.filter((entry) => {
    if (categoryFilter && entry.category !== categoryFilter) return false;
    if (actorFilter && entry.actorAdminId !== actorFilter) return false;
    const q = search.trim().toLowerCase();
    if (q) {
      const hay =
        `${entry.description} ${entry.actorName} ${entry.targetLabel} ${entry.targetId}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-border bg-surface-muted/60 px-4 py-3 text-xs text-muted-foreground">
        <div className="flex items-start gap-2.5">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
          <span>
            Showing admin and role events derived from the centralized{" "}
            <strong className="text-foreground">Activity Logs</strong> store. These
            demo logs are <strong className="text-foreground">not</strong>{" "}
            tamper-proof security audit records.
          </span>
        </div>
        <Link
          href="/activity-logs?module=admin-users"
          className="shrink-0 font-medium text-brand hover:underline"
        >
          Open Full Activity Logs →
        </Link>
      </div>

      <SurfaceCard className="bg-surface p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <SearchInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onClear={() => setSearch("")}
            placeholder="Search description, actor, or target..."
          />
          <Select
            aria-label="Filter by activity type"
            value={categoryFilter}
            options={CATEGORY_OPTIONS}
            onChange={(e) =>
              setCategoryFilter(e.target.value as "" | AdminActivityCategory)
            }
          />
          <Select
            aria-label="Filter by actor"
            value={actorFilter}
            options={[
              { value: "", label: "All Admin Actors" },
              ...adminUsers.map((u) => ({ value: u.id, label: u.name })),
            ]}
            onChange={(e) => setActorFilter(e.target.value)}
          />
        </div>
      </SurfaceCard>

      <SurfaceCard className="overflow-hidden bg-surface p-0">
        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={History}
              title="No matching activity logs"
              description="Try clearing your search or category filter to view admin history."
            />
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {filtered.map((entry) => (
              <li
                key={entry.id}
                className="flex flex-col gap-2 px-5 py-4 transition-colors hover:bg-surface-muted/30 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusTag variant={ADMIN_ACTIVITY_VARIANTS[entry.category]}>
                      {ADMIN_ACTIVITY_LABELS[entry.category]}
                    </StatusTag>
                    {entry.targetType === "user" ? (
                      <Link
                        href={`/admin-users/${entry.targetId}`}
                        className="font-mono text-xs text-brand hover:underline"
                      >
                        {entry.targetLabel} ({entry.targetId})
                      </Link>
                    ) : (
                      <span className="font-mono text-xs text-muted-foreground">
                        Role: {entry.targetLabel} ({entry.targetId})
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-foreground">{entry.description}</p>
                  <p className="text-xs text-muted-foreground">
                    By <span className="font-medium text-foreground">{entry.actorName}</span>{" "}
                    ({entry.actorRoleName})
                  </p>
                </div>
                <span className="shrink-0 font-mono text-xs text-subtle-foreground tabular-nums">
                  {formatTicketDateTime(entry.timestamp)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </SurfaceCard>
    </div>
  );
}
