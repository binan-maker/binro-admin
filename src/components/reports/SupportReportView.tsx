"use client";

import Link from "next/link";
import { LifeBuoy } from "lucide-react";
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
import type { SupportReport } from "@/types";
import { EmptyState, StatusTag, SurfaceCard } from "@/components/ui";
import {
  TICKET_CATEGORY_LABELS,
  TICKET_PRIORITY_LABELS,
  TICKET_PRIORITY_VARIANTS,
  TICKET_STATUS_LABELS,
  TICKET_STATUS_VARIANTS,
  formatCount,
  formatResolutionDuration,
  formatTicketDateTime,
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

export function SupportReportView({ report }: SupportReportViewProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-9">
        <ReportKpiCard label="Total Tickets" value={formatCount(report.totalTickets)} />
        <ReportKpiCard label="Open" value={formatCount(report.openTickets)} tone="brand" />
        <ReportKpiCard label="In Progress" value={formatCount(report.inProgressTickets)} tone="warning" />
        <ReportKpiCard label="Waiting" value={formatCount(report.waitingForCustomerTickets)} />
        <ReportKpiCard label="Resolved" value={formatCount(report.resolvedTickets)} tone="success" />
        <ReportKpiCard label="Closed" value={formatCount(report.closedTickets)} />
        <ReportKpiCard label="High Priority" value={formatCount(report.highPriorityTickets)} tone="warning" />
        <ReportKpiCard
          label="Urgent"
          value={formatCount(report.urgentTickets)}
          tone={report.urgentTickets > 0 ? "error" : "default"}
        />
        <ReportKpiCard
          label="Avg Resolution"
          value={formatResolutionDuration(report.avgResolutionHours)}
          tone={report.avgResolutionHours !== null ? "brand" : "default"}
          sublabel={
            report.resolvedWithTimestampCount > 0
              ? `From ${report.resolvedWithTimestampCount} timestamped ticket${report.resolvedWithTimestampCount === 1 ? "" : "s"}`
              : "Timestamps unavailable"
          }
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ReportChartCard
          title="Tickets Created Over Time"
          subtitle="Support request volume by creation month"
          isEmpty={report.createdOverTime.length === 0}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={[...report.createdOverTime]} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#eef0f3" strokeDasharray="3 3" />
              <XAxis dataKey="label" tick={REPORT_AXIS_TICK_STYLE} axisLine={{ stroke: "#e5e7eb" }} tickLine={false} />
              <YAxis allowDecimals={false} tick={REPORT_AXIS_TICK_STYLE} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={REPORT_TOOLTIP_STYLE}
                cursor={{ fill: "#f7f8fa" }}
                formatter={(value) => [`${Number(value)} tickets`, "Created"]}
              />
              <Bar dataKey="count" fill="#1d4ed8" radius={[4, 4, 0, 0]} maxBarSize={36} />
            </BarChart>
          </ResponsiveContainer>
        </ReportChartCard>

        <ReportChartCard
          title="Tickets by Status"
          subtitle="Current distribution across workflow statuses"
          isEmpty={report.byStatus.length === 0}
        >
          <div className="flex h-full flex-col items-center justify-center gap-5 sm:flex-row">
            <div className="relative h-[180px] w-[180px] shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[...report.byStatus]}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={52}
                    outerRadius={76}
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
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-xl font-semibold text-foreground tabular-nums">
                  {report.totalTickets}
                </span>
                <span className="text-[11px] text-muted-foreground">Tickets</span>
              </div>
            </div>
            <ul className="w-full max-w-[200px] space-y-2 text-xs">
              {report.byStatus.map((entry) => (
                <li key={entry.name} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-foreground">
                    <span className="h-2.5 w-2.5 rounded-[3px]" style={{ backgroundColor: entry.color }} aria-hidden="true" />
                    {entry.name}
                  </span>
                  <span className="font-mono text-muted-foreground tabular-nums">{entry.value}</span>
                </li>
              ))}
            </ul>
          </div>
        </ReportChartCard>

        <ReportChartCard
          title="Tickets by Priority"
          subtitle="Urgent, high, medium, and low priority mix"
          isEmpty={report.byPriority.length === 0}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={[...report.byPriority]} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#eef0f3" strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={REPORT_AXIS_TICK_STYLE} axisLine={{ stroke: "#e5e7eb" }} tickLine={false} />
              <YAxis allowDecimals={false} tick={REPORT_AXIS_TICK_STYLE} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={REPORT_TOOLTIP_STYLE}
                cursor={{ fill: "#f7f8fa" }}
                formatter={(value) => [`${Number(value)} tickets`, "Count"]}
              />
              <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={44}>
                {report.byPriority.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ReportChartCard>

        <ReportChartCard
          title="Tickets by Category"
          subtitle="Support issues grouped by category"
          isEmpty={report.byCategory.length === 0}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={[...report.byCategory]}
              layout="vertical"
              margin={{ top: 4, right: 18, left: 20, bottom: 0 }}
            >
              <CartesianGrid horizontal={false} stroke="#eef0f3" strokeDasharray="3 3" />
              <XAxis type="number" allowDecimals={false} tick={REPORT_AXIS_TICK_STYLE} axisLine={false} tickLine={false} />
              <YAxis
                type="category"
                dataKey="name"
                width={140}
                tick={REPORT_AXIS_TICK_STYLE}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={REPORT_TOOLTIP_STYLE}
                cursor={{ fill: "#f7f8fa" }}
                formatter={(value) => [`${Number(value)} tickets`, "Count"]}
              />
              <Bar dataKey="count" fill="#3b82f6" radius={[0, 4, 4, 0]} maxBarSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </ReportChartCard>

        <ReportChartCard
          title="Tickets Handled by Admin"
          subtitle="Active vs. resolved/closed ticket assignments per demo admin"
          isEmpty={report.byAdmin.length === 0}
          className="lg:col-span-2"
          heightClass="h-[230px]"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={[...report.byAdmin]} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#eef0f3" strokeDasharray="3 3" />
              <XAxis dataKey="adminName" tick={REPORT_AXIS_TICK_STYLE} axisLine={{ stroke: "#e5e7eb" }} tickLine={false} />
              <YAxis allowDecimals={false} tick={REPORT_AXIS_TICK_STYLE} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={REPORT_TOOLTIP_STYLE} cursor={{ fill: "#f7f8fa" }} />
              <Bar dataKey="activeOpen" name="Active / Open" stackId="a" fill="#1d4ed8" maxBarSize={44} />
              <Bar dataKey="resolvedOrClosed" name="Resolved / Closed" stackId="a" fill="#15803d" radius={[4, 4, 0, 0]} maxBarSize={44} />
            </BarChart>
          </ResponsiveContainer>
        </ReportChartCard>
      </div>

      {/* Support Tickets Detail Table */}
      <SurfaceCard className="overflow-hidden bg-surface p-0 print-break-inside-avoid">
        <div className="border-b border-border px-5 py-4">
          <h3 className="text-sm font-semibold text-foreground">Support Ticket Report Table</h3>
          <p className="text-xs text-muted-foreground">
            {report.rows.length} ticket{report.rows.length === 1 ? "" : "s"} matching active filters.
          </p>
        </div>

        {report.rows.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={LifeBuoy}
              title="No matching tickets"
              description="Try adjusting or resetting your date range, priority, or status filters."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-muted/60 text-xs font-medium text-muted-foreground">
                  <th className="px-5 py-3">Ticket</th>
                  <th className="px-3 py-3">Customer / Property</th>
                  <th className="px-3 py-3">Category</th>
                  <th className="px-3 py-3">Priority</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3">Assignee</th>
                  <th className="px-5 py-3 text-right">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {report.rows.map((row) => (
                  <tr key={row.id} className="transition-colors hover:bg-surface-muted/40">
                    <td className="px-5 py-3">
                      <Link
                        href={`/support/${row.id}`}
                        className="font-medium text-foreground hover:text-brand hover:underline"
                      >
                        {row.subject}
                      </Link>
                      <p className="font-mono text-[11px] text-subtle-foreground">{row.id}</p>
                    </td>
                    <td className="px-3 py-3">
                      <p className="text-foreground">{row.customerName}</p>
                      <p className="text-xs text-muted-foreground">{row.propertyName}</p>
                    </td>
                    <td className="px-3 py-3 text-xs text-foreground">
                      {TICKET_CATEGORY_LABELS[row.category]}
                    </td>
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
                    <td className="px-3 py-3 text-xs text-foreground">{row.assigneeName}</td>
                    <td className="px-5 py-3 text-right font-mono text-xs text-muted-foreground tabular-nums">
                      {formatTicketDateTime(row.createdAt)}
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
