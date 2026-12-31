"use client";

import { useEffect } from "react";
import Link from "next/link";
import {
  ArrowRight,
  IndianRupee,
  Info,
  ShieldAlert,
  UserCheck,
  X,
} from "lucide-react";
import type { ActivityLogRecord } from "@/types";
import { StatusTag } from "@/components/ui";
import {
  ACTIVITY_ACTION_TYPE_LABELS,
  ACTIVITY_ACTION_TYPE_VARIANTS,
  ACTIVITY_CATEGORY_LABELS,
  ACTIVITY_MODULE_LABELS,
  ACTIVITY_SEVERITY_LABELS,
  formatTicketDateTime,
  getActivityEntityHref,
} from "@/lib";

interface ActivityDetailDrawerProps {
  entry: ActivityLogRecord | null;
  onClose: () => void;
}

export function ActivityDetailDrawer({
  entry,
  onClose,
}: ActivityDetailDrawerProps) {
  useEffect(() => {
    if (!entry) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [entry, onClose]);

  if (!entry) return null;

  const entityHref = getActivityEntityHref(entry);
  const metadataEntries = entry.metadata
    ? Object.entries(entry.metadata).filter(([, val]) => val !== undefined)
    : [];
  const hasChangeDiff =
    entry.previousValue !== null &&
    entry.previousValue !== undefined ||
    (entry.newValue !== null && entry.newValue !== undefined);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="activity-drawer-title"
    >
      <div
        className="fixed inset-0 bg-gray-900/15 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-border bg-surface shadow-[var(--shadow-popover)]">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-border bg-surface px-6 py-4">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold text-brand">
                {entry.id}
              </span>
              <StatusTag variant={ACTIVITY_ACTION_TYPE_VARIANTS[entry.actionType]}>
                {ACTIVITY_ACTION_TYPE_LABELS[entry.actionType]}
              </StatusTag>
              {entry.severity === "financial" ? (
                <StatusTag variant="warning">
                  <IndianRupee className="mr-0.5 h-3 w-3" aria-hidden="true" />
                  Financial
                </StatusTag>
              ) : entry.severity === "security" ? (
                <StatusTag variant="error">
                  <ShieldAlert className="mr-0.5 h-3 w-3" aria-hidden="true" />
                  Security
                </StatusTag>
              ) : null}
            </div>
            <h2
              id="activity-drawer-title"
              className="text-lg font-semibold tracking-tight text-foreground"
            >
              {entry.action}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close activity details"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-subtle-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {/* Full Description */}
          <div className="space-y-1.5">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-subtle-foreground">
              Description
            </h3>
            <p className="text-sm leading-relaxed text-foreground">
              {entry.description}
            </p>
          </div>

          {/* Core Audit Metadata */}
          <dl className="grid grid-cols-1 gap-4 rounded-xl border border-border bg-surface p-4 text-xs sm:grid-cols-2">
            <div>
              <dt className="text-subtle-foreground">Performed By</dt>
              <dd className="mt-1 flex items-center gap-1.5 font-medium text-foreground">
                <UserCheck className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                <Link
                  href={`/admin-users/${entry.actorAdminId}`}
                  className="hover:text-brand hover:underline"
                >
                  {entry.actorName}
                </Link>
              </dd>
            </div>
            <div>
              <dt className="text-subtle-foreground">Role at Time of Action</dt>
              <dd className="mt-1 font-medium text-foreground">
                {entry.actorRoleName || "Not recorded"}
              </dd>
            </div>
            <div>
              <dt className="text-subtle-foreground">Date &amp; Time</dt>
              <dd className="mt-1 font-mono font-medium text-foreground tabular-nums">
                {formatTicketDateTime(entry.timestamp)}
              </dd>
            </div>
            <div>
              <dt className="text-subtle-foreground">Classification</dt>
              <dd className="mt-1 font-medium text-foreground">
                {ACTIVITY_SEVERITY_LABELS[entry.severity]}
              </dd>
            </div>
            <div>
              <dt className="text-subtle-foreground">Module</dt>
              <dd className="mt-1 font-medium text-foreground">
                {ACTIVITY_MODULE_LABELS[entry.module]}
              </dd>
            </div>
            <div>
              <dt className="text-subtle-foreground">Category</dt>
              <dd className="mt-1 font-medium text-foreground">
                {ACTIVITY_CATEGORY_LABELS[entry.category]}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-subtle-foreground">Related Record</dt>
              <dd className="mt-1 flex flex-wrap items-center justify-between gap-2">
                <span className="font-medium text-foreground">
                  {entry.entityLabel}{" "}
                  <span className="font-mono text-subtle-foreground">
                    ({entry.entityId})
                  </span>
                </span>
                {entityHref ? (
                  <Link
                    href={entityHref}
                    onClick={onClose}
                    className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline"
                  >
                    Open Record
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                ) : null}
              </dd>
            </div>
          </dl>

          {/* Previous / New Values (only shown when factually present) */}
          {hasChangeDiff ? (
            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-subtle-foreground">
                Recorded Value Change
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-border bg-surface-muted/50 p-3 text-xs">
                  <p className="text-[11px] font-medium text-subtle-foreground">
                    Previous Value
                  </p>
                  <p className="mt-1 break-words font-medium text-foreground">
                    {entry.previousValue ?? "Not recorded"}
                  </p>
                </div>
                <div className="rounded-lg border border-brand-border bg-brand-subtle/40 p-3 text-xs">
                  <p className="text-[11px] font-medium text-brand">
                    New Value
                  </p>
                  <p className="mt-1 break-words font-medium text-foreground">
                    {entry.newValue ?? "Not recorded"}
                  </p>
                </div>
              </div>
            </div>
          ) : null}

          {/* Additional Metadata */}
          {metadataEntries.length > 0 ? (
            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-subtle-foreground">
                Additional Metadata
              </h3>
              <dl className="divide-y divide-border rounded-xl border border-border bg-surface text-xs">
                {metadataEntries.map(([key, value]) => (
                  <div
                    key={key}
                    className="flex items-start justify-between gap-3 px-4 py-2.5"
                  >
                    <dt className="font-mono text-subtle-foreground">{key}</dt>
                    <dd className="break-words text-right font-medium text-foreground">
                      {value === null
                        ? "—"
                        : typeof value === "boolean"
                          ? value
                            ? "Yes"
                            : "No"
                          : String(value)}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}

          {/* Read-only / Demo Disclosure */}
          <div className="flex items-start gap-2.5 rounded-xl border border-border bg-surface-muted/50 px-3.5 py-3 text-xs text-muted-foreground">
            <Info
              className="mt-0.5 h-4 w-4 shrink-0 text-brand"
              aria-hidden="true"
            />
            <span>
              Historical activity entries are read-only and cannot be edited or
              deleted in BinRo Admin. This is a frontend demo log — not a
              tamper-proof production security audit record.
            </span>
          </div>
        </div>
      </aside>
    </div>
  );
}
