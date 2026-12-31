"use client";

import Link from "next/link";
import { UserCheck } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TenancyStatus, TenantReport } from "@/types";
import { EmptyState, StatusTag, SurfaceCard } from "@/components/ui";
import { TENANCY_STATUS_VARIANTS, formatCount, formatShortDate } from "@/lib";
import { ReportKpiCard } from "./ReportKpiCard";
import {
  REPORT_AXIS_TICK_STYLE,
  REPORT_TOOLTIP_STYLE,
  ReportChartCard,
} from "./ReportChartCard";

interface TenantReportViewProps {
  report: TenantReport;
}

export function TenantReportView({ report }: TenantReportViewProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <ReportKpiCard label="Total Tenant Records" value={formatCount(report.totalTenants)} />
        <ReportKpiCard label="Active Tenants" value={formatCount(report.activeTenants)} tone="success" />
        <ReportKpiCard label="Upcoming Move-Ins" value={formatCount(report.upcomingMoveIns)} tone="brand" />
        <ReportKpiCard label="Notice Period" value={formatCount(report.noticePeriodTenants)} tone="warning" />
        <ReportKpiCard label="Moved Out" value={formatCount(report.movedOutTenants)} />
        <ReportKpiCard
          label="Cancelled"
          value={formatCount(report.cancelledTenants)}
          tone={report.cancelledTenants > 0 ? "error" : "default"}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ReportChartCard
          title="Tenant Growth Over Time"
          subtitle="Cumulative tenant records by joining date"
          isEmpty={report.growthSeries.length === 0}
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={[...report.growthSeries]} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="tenantCumGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1d4ed8" stopOpacity={0.14} />
                  <stop offset="95%" stopColor="#1d4ed8" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#eef0f3" strokeDasharray="3 3" />
              <XAxis dataKey="label" tick={REPORT_AXIS_TICK_STYLE} axisLine={{ stroke: "#e5e7eb" }} tickLine={false} />
              <YAxis allowDecimals={false} tick={REPORT_AXIS_TICK_STYLE} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={REPORT_TOOLTIP_STYLE}
                formatter={(value) => [`${Number(value)} tenants`, "Cumulative total"]}
              />
              <Area type="monotone" dataKey="cumulative" stroke="#1d4ed8" strokeWidth={2} fill="url(#tenantCumGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </ReportChartCard>

        <ReportChartCard
          title="Tenant Status Distribution"
          subtitle="Breakdown by current tenancy status"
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
                  {report.totalTenants}
                </span>
                <span className="text-[11px] text-muted-foreground">Records</span>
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
          title="Occupancy Trend Over Time"
          subtitle="Estimated % based on tenant joining/move-out dates vs. registered active beds"
          isEmpty={report.occupancyTrend.length === 0}
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={[...report.occupancyTrend]} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#eef0f3" strokeDasharray="3 3" />
              <XAxis dataKey="label" tick={REPORT_AXIS_TICK_STYLE} axisLine={{ stroke: "#e5e7eb" }} tickLine={false} />
              <YAxis
                domain={[0, 100]}
                tick={REPORT_AXIS_TICK_STYLE}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: number) => `${v}%`}
              />
              <Tooltip
                contentStyle={REPORT_TOOLTIP_STYLE}
                formatter={(value) => [`${Number(value)}%`, "Occupancy rate"]}
              />
              <Line
                type="monotone"
                dataKey="occupancyPct"
                stroke="#15803d"
                strokeWidth={2}
                dot={{ r: 3, fill: "#ffffff", stroke: "#15803d", strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ReportChartCard>

        <ReportChartCard
          title="Tenants by Property"
          subtitle="Tenant records mapped to each PG building"
          isEmpty={report.byProperty.length === 0}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={[...report.byProperty.slice(0, 8)]}
              layout="vertical"
              margin={{ top: 4, right: 18, left: 20, bottom: 0 }}
            >
              <CartesianGrid horizontal={false} stroke="#eef0f3" strokeDasharray="3 3" />
              <XAxis type="number" allowDecimals={false} tick={REPORT_AXIS_TICK_STYLE} axisLine={false} tickLine={false} />
              <YAxis
                type="category"
                dataKey="propertyName"
                width={130}
                tick={REPORT_AXIS_TICK_STYLE}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={REPORT_TOOLTIP_STYLE}
                cursor={{ fill: "#f7f8fa" }}
                formatter={(value) => [`${Number(value)} tenants`, "Records"]}
              />
              <Bar dataKey="count" fill="#1d4ed8" radius={[0, 4, 4, 0]} maxBarSize={22} />
            </BarChart>
          </ResponsiveContainer>
        </ReportChartCard>
      </div>

      {/* Tenant Table */}
      <SurfaceCard className="overflow-hidden bg-surface p-0 print-break-inside-avoid">
        <div className="border-b border-border px-5 py-4">
          <h3 className="text-sm font-semibold text-foreground">Tenant Records Summary</h3>
          <p className="text-xs text-muted-foreground">
            Showing {Math.min(report.rows.length, 25)} of {report.rows.length} records (export includes all {report.rows.length} filtered rows).
            PG tenant rent is intentionally excluded from BinRo revenue reporting.
          </p>
        </div>

        {report.rows.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={UserCheck}
              title="No matching tenant records"
              description="Adjust or reset your customer or property filters to view tenants."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-muted/60 text-xs font-medium text-muted-foreground">
                  <th className="px-5 py-3">Tenant</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Property</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Joining Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {report.rows.slice(0, 25).map((row) => (
                  <tr key={row.id} className="transition-colors hover:bg-surface-muted/40">
                    <td className="px-5 py-3">
                      <Link
                        href={`/tenants/${row.id}`}
                        className="font-medium text-foreground hover:text-brand hover:underline"
                      >
                        {row.fullName}
                      </Link>
                      <p className="font-mono text-[11px] text-subtle-foreground">{row.id}</p>
                    </td>
                    <td className="px-4 py-3 text-foreground">{row.customerName}</td>
                    <td className="px-4 py-3 text-muted-foreground">{row.propertyName}</td>
                    <td className="px-4 py-3">
                      <StatusTag
                        variant={
                          TENANCY_STATUS_VARIANTS[row.statusKey as TenancyStatus] ?? "neutral"
                        }
                      >
                        {row.status}
                      </StatusTag>
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-xs text-muted-foreground tabular-nums">
                      {formatShortDate(row.joiningDate)}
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
