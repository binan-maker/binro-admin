"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, ArrowUpDown, LifeBuoy } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { SortDirection, SupportReport } from "@/types";
import { EmptyState, StatusTag, SurfaceCard } from "@/components/ui";
import {
  TICKET_CATEGORY_LABELS,
  TICKET_PRIORITY_LABELS,
  TICKET_PRIORITY_VARIANTS,
  TICKET_STATUS_LABELS,
  TICKET_STATUS_VARIANTS,
  formatCount,
  formatResolutionDuration,
  formatShortDate,
} from "@/lib";
import { ReportKpiCard } from "./ReportKpiCard";
import {
  REPORT_AXIS_TICK_STYLE,
  REPORT_TOOLTIP_STYLE,
  ReportChartCard,
} from "./ReportChartCard";

interface SupportReportViewProps {
  report: SupportReport;
}

type SupportSortField =
  | "subject"
  | "customerName"
  | "propertyName"
  | "priority"
  | "status"
  | "createdAt";

const PRIORITY_ORDER = { urgent: 4, high: 3, medium: 2, low: 1 } as const;
const STATUS_ORDER = {
  open: 1,
  in_progress: 2,
  waiting_for_customer: 3,
  resolved: 4,
  closed: 5,
} as const;

export function SupportReportView({ report }: SupportReportViewProps) {
  const [sortField, setSortField] = useState<SupportSortField>("createdAt");
  const [sortDir, setSortDir] = useState<SortDirection>("desc");

  const handleSort = (field: SupportSortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir(field === "createdAt" || field === "priority" ? "desc" : "asc");
    }
  };

  const renderSortIcon = (field: SupportSortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-3 w-3 text-subtle-foreground" aria-hidden="true" />;
    }
    return sortDir === "asc" ? (
      <ArrowUp className="h-3 w-3 text-brand" aria-hidden="true" />
    ) : (
      <ArrowDown className="h-3 w-3 text-brand" aria-hidden="true" />
    );
  };

  const sortedRows = [...report.rows].sort((a, b) => {
    let cmp = 0;
    if (sortField === "subject") cmp = a.subject.localeCompare(b.subject);
    else if (sortField === "customerName") cmp = a.customerName.localeCompare(b.customerName);
    else if (sortField === "propertyName") cmp = a.propertyName.localeCompare(b.propertyName);
    else if (sortField === "priority") cmp = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
    else if (sortField === "status") cmp = STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
    else cmp = a.createdAt.localeCompare(b.createdAt);
    return sortDir === "asc" ? cmp : -cmp;
  });

  // Only show average resolution when backed by at least 2 valid timestamped resolutions
  const showAvgResolution =
    report.avgResolutionHours !== null && report.resolvedWithTimestampCount >= 2;

  return (
    <div className="space-y-6">
      {/* 4 Primary KPI Cards */}
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <ReportKpiCard label="Total Tickets" value={formatCount(report.totalTickets)} />
          <ReportKpiCard label="Open" value={formatCount(report.openTickets)} tone="brand" />
          <ReportKpiCard label="In Progress" value={formatCount(report.inProgressTickets)} />
          <ReportKpiCard label="Resolved" value={formatCount(report.resolvedTickets)} tone="success" />
        </div>

        {/* Compact Secondary Summary */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 px-1 text-xs text-muted-foreground">
          <span>
            Waiting: <strong className="font-medium text-foreground tabular-nums">{formatCount(report.waitingForCustomerTickets)}</strong>
          </span>
          <span>
            Closed: <strong className="font-medium text-foreground tabular-nums">{formatCount(report.closedTickets)}</strong>
          </span>
          <span>
            High Priority: <strong className="font-medium text-foreground tabular-nums">{formatCount(report.highPriorityTickets)}</strong>
          </span>
          <span>
            Urgent: <strong className="font-medium text-foreground tabular-nums">{formatCount(report.urgentTickets)}</strong>
          </span>
          {showAvgResolution ? (
            <span>
              Avg Resolution:{" "}
              <strong className="font-medium text-foreground tabular-nums">
                {formatResolutionDuration(report.avgResolutionHours)}
              </strong>
            </span>
          ) : null}
        </div>
      </div>

      {/* 3 Core Charts */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <ReportChartCard
          title="Tickets Over Time"
          isEmpty={report.createdOverTime.length === 0}
          heightClass="h-[220px]"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={[...report.createdOverTime]} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#f1f5f9" strokeDasharray="3 3" />
              <XAxis dataKey="label" tick={REPORT_AXIS_TICK_STYLE} axisLine={{ stroke: "#e5e7eb" }} tickLine={false} />
              <YAxis allowDecimals={false} tick={REPORT_AXIS_TICK_STYLE} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={REPORT_TOOLTIP_STYLE}
                cursor={{ fill: "#f8fafc" }}
                formatter={(value) => [`${Number(value)}`, "Tickets"]}
              />
              <Bar dataKey="count" fill="#1d4ed8" radius={[4, 4, 0, 0]} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </ReportChartCard>

        <ReportChartCard
          title="Tickets by Status"
          isEmpty={report.byStatus.length === 0}
          heightClass="h-[220px]"
        >
          <div className="flex h-full flex-col items-center justify-center gap-4">
            <div className="relative h-[136px] w-[136px] shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[...report.byStatus]}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={42}
                    outerRadius={62}
                    paddingAngle={2}
                    stroke="#ffffff"
                    strokeWidth={2}
                  >
                    {report.byStatus.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={REPORT_TOOLTIP_STYLE} />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-lg font-semibold text-foreground tabular-nums">
                  {report.totalTickets}
                </span>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1 text-[11px] text-muted-foreground">
              {report.byStatus.map((entry) => (
                <span key={entry.name} className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: entry.color }}
                    aria-hidden="true"
                  />
                  {entry.name} ({entry.value})
                </span>
              ))}
            </div>
          </div>
        </ReportChartCard>

        <ReportChartCard
          title="Tickets by Priority"
          isEmpty={report.byPriority.length === 0}
          heightClass="h-[220px]"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={[...report.byPriority]} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#f1f5f9" strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={REPORT_AXIS_TICK_STYLE} axisLine={{ stroke: "#e5e7eb" }} tickLine={false} />
              <YAxis allowDecimals={false} tick={REPORT_AXIS_TICK_STYLE} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={REPORT_TOOLTIP_STYLE}
                cursor={{ fill: "#f8fafc" }}
                formatter={(value) => [`${Number(value)}`, "Tickets"]}
              />
              <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={36}>
                {report.byPriority.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ReportChartCard>
      </div>

      {/* Clean Support Tickets Table */}
      <SurfaceCard className="overflow-hidden border-border/80 bg-surface p-0 shadow-none print-break-inside-avoid">
        <div className="flex items-center justify-between border-b border-border/80 px-5 py-3.5">
          <h3 className="text-sm font-medium text-foreground">Tickets</h3>
          <span className="text-xs text-muted-foreground tabular-nums">
            {sortedRows.length}
          </span>
        </div>

        {sortedRows.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={LifeBuoy}
              title="No matching tickets"
              description="Try adjusting or resetting filters."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border/80 bg-surface-muted/40 text-xs font-medium text-muted-foreground">
                  <th className="px-5 py-3">
                    <button type="button" className="inline-flex items-center gap-1 hover:text-foreground" onClick={() => handleSort("subject")}>
                      Ticket {renderSortIcon("subject")}
                    </button>
                  </th>
                  <th className="px-3 py-3">
                    <button type="button" className="inline-flex items-center gap-1 hover:text-foreground" onClick={() => handleSort("customerName")}>
                      Customer {renderSortIcon("customerName")}
                    </button>
                  </th>
                  <th className="px-3 py-3">
                    <button type="button" className="inline-flex items-center gap-1 hover:text-foreground" onClick={() => handleSort("propertyName")}>
                      Property {renderSortIcon("propertyName")}
                    </button>
                  </th>
                  <th className="px-3 py-3">
                    <button type="button" className="inline-flex items-center gap-1 hover:text-foreground" onClick={() => handleSort("priority")}>
                      Priority {renderSortIcon("priority")}
                    </button>
                  </th>
                  <th className="px-3 py-3">
                    <button type="button" className="inline-flex items-center gap-1 hover:text-foreground" onClick={() => handleSort("status")}>
                      Status {renderSortIcon("status")}
                    </button>
                  </th>
                  <th className="px-3 py-3 text-right">
                    <button type="button" className="inline-flex items-center gap-1 hover:text-foreground" onClick={() => handleSort("createdAt")}>
                      Created {renderSortIcon("createdAt")}
                    </button>
                  </th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {sortedRows.map((row) => (
                  <tr key={row.id} className="transition-colors hover:bg-surface-muted/35">
                    <td className="px-5 py-3">
                      <Link
                        href={`/support/${row.id}`}
                        className="font-medium text-foreground hover:text-brand hover:underline"
                      >
                        {row.subject}
                      </Link>
                      <p className="mt-0.5 text-[11px] text-subtle-foreground">
                        <span className="font-mono">{row.id}</span> · {TICKET_CATEGORY_LABELS[row.category]}
                      </p>
                    </td>
                    <td className="px-3 py-3 text-foreground">{row.customerName}</td>
                    <td className="px-3 py-3 text-muted-foreground">{row.propertyName}</td>
                    <td className="px-3 py-3">
                      <StatusTag variant={TICKET_PRIORITY_VARIANTS[row.priority]}>
                        {TICKET_PRIORITY_LABELS[row.priority]}
                      </StatusTag>
                    </td>
                    <td className="px-3 py-3">
                      <StatusTag variant={TICKET_STATUS_VARIANTS[row.status]}>
                        {TICKET_STATUS_LABELS[row.status]}
                      </StatusTag>
                    </td>
                    <td className="px-3 py-3 text-right text-xs text-muted-foreground tabular-nums">
                      {formatShortDate(row.createdAt)}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Link
                        href={`/support/${row.id}`}
                        className="text-xs font-medium text-brand hover:underline"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SurfaceCard>
    </div>
  );
}
