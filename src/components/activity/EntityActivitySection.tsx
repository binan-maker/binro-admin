"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, IndianRupee, ScrollText, ShieldAlert } from "lucide-react";
import type { ActivityLogRecord } from "@/types";
import { EmptyState, StatusTag, SurfaceCard } from "@/components/ui";
import {
  ACTIVITY_ACTION_TYPE_LABELS,
  ACTIVITY_ACTION_TYPE_VARIANTS,
  ACTIVITY_MODULE_LABELS,
  formatTicketDateTime,
} from "@/lib";
import { ActivityDetailDrawer } from "./ActivityDetailDrawer";

interface EntityActivitySectionProps {
  title: string;
  subtitle?: string;
  logs: readonly ActivityLogRecord[];
  viewAllHref: string;
  emptyTitle?: string;
  emptyDescription?: string;
  maxItems?: number;
}

export function EntityActivitySection({
  title,
  subtitle = "Pulled from the shared Activity Logs store (demo records).",
  logs,
  viewAllHref,
  emptyTitle = "No activity recorded yet",
  emptyDescription = "Changes made to this record during the demo session will appear here automatically.",
  maxItems = 15,
}: EntityActivitySectionProps) {
  const [selected, setSelected] = useState<ActivityLogRecord | null>(null);
  const sorted = [...logs]
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
    .slice(0, maxItems);

  return (
    <>
      <SurfaceCard padded={false} className="overflow-hidden bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              {title} ({logs.length})
            </h2>
            <p className="text-xs text-muted-foreground">{subtitle}</p>
          </div>
          <Link
            href={viewAllHref}
            className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline"
          >
            Open in Activity Logs
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {sorted.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={ScrollText}
              title={emptyTitle}
              description={emptyDescription}
            />
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {sorted.map((entry) => (
              <li
                key={entry.id}
                className="flex flex-col gap-2 px-5 py-3.5 transition-colors hover:bg-surface-muted/30 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] font-semibold text-brand">
                      {entry.id}
                    </span>
                    <StatusTag
                      variant={ACTIVITY_ACTION_TYPE_VARIANTS[entry.actionType]}
                    >
                      {ACTIVITY_ACTION_TYPE_LABELS[entry.actionType]}
                    </StatusTag>
                    {entry.severity === "financial" ? (
                      <IndianRupee
                        className="h-3.5 w-3.5 text-warning"
                        aria-label="Financial action"
                      />
                    ) : entry.severity === "security" ? (
                      <ShieldAlert
                        className="h-3.5 w-3.5 text-error"
                        aria-label="Security event"
                      />
                    ) : null}
                    <span className="text-xs font-medium text-foreground">
                      {entry.action}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {entry.description}
                  </p>
                  <p className="text-[11px] text-subtle-foreground">
                    By <span className="font-medium text-foreground">{entry.actorName}</span> ·{" "}
                    {ACTIVITY_MODULE_LABELS[entry.module]}
                  </p>
                </div>
                <div className="flex shrink-0 flex-row items-center gap-3 sm:flex-col sm:items-end sm:gap-1">
                  <span className="font-mono text-[11px] text-subtle-foreground tabular-nums">
                    {formatTicketDateTime(entry.timestamp)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelected(entry)}
                    className="text-xs font-medium text-brand hover:underline"
                  >
                    Details
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </SurfaceCard>

      <ActivityDetailDrawer entry={selected} onClose={() => setSelected(null)} />
    </>
  );
}
