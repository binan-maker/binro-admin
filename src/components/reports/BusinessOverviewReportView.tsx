"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { BusinessOverviewReport } from "@/types";
import { formatCount, formatINR, formatINRCompact } from "@/lib";
import { ReportKpiCard } from "./ReportKpiCard";
import {
  REPORT_AXIS_TICK_STYLE,
  REPORT_TOOLTIP_STYLE,
  ReportChartCard,
} from "./ReportChartCard";

interface BusinessOverviewReportViewProps {
  report: BusinessOverviewReport;
  rangeLabel: string;
}

export function BusinessOverviewReportView({
  report,
  rangeLabel,
}: BusinessOverviewReportViewProps) {
  void rangeLabel;
  const series = [...report.monthlySeries];
  const hasSeries = series.length > 0;

  return (
    <div className="space-y-6">
      {/* 8 Primary KPI Cards */}
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <ReportKpiCard label="Customers" value={formatCount(report.totalCustomers)} />
          <ReportKpiCard label="Properties" value={formatCount(report.totalProperties)} />
          <ReportKpiCard label="Beds" value={formatCount(report.totalBeds)} />
          <ReportKpiCard label="Tenants" value={formatCount(report.totalTenants)} />
          <ReportKpiCard
            label="Active Subscriptions"
            value={formatCount(report.activeSubscriptions)}
            tone="brand"
          />
          <ReportKpiCard
            label="Net Revenue"
            value={formatINR(report.verifiedNetRevenue)}
            tone="success"
          />
          <ReportKpiCard
            label="Pending Payments"
            value={formatINR(report.pendingPaymentsAmount)}
            tone={report.pendingPaymentsCount > 0 ? "warning" : "default"}
          />
          <ReportKpiCard
            label="Open Tickets"
            value={formatCount(report.openSupportTickets)}
          />
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 px-1 text-xs text-muted-foreground">
          <span>
            Active Customers: <strong className="font-medium text-foreground tabular-nums">{formatCount(report.activeCustomers)}</strong>
          </span>
          <span>
            Rooms: <strong className="font-medium text-foreground tabular-nums">{formatCount(report.totalRooms)}</strong>
          </span>
          <span>
            Occupied: <strong className="font-medium text-foreground tabular-nums">{formatCount(report.occupiedBeds)}</strong>
          </span>
          <span>
            Available: <strong className="font-medium text-foreground tabular-nums">{formatCount(report.availableBeds)}</strong>
          </span>
          <span>
            Expired Subs: <strong className="font-medium text-foreground tabular-nums">{formatCount(report.expiredSubscriptions)}</strong>
          </span>
          <span>
            Refunds: <strong className="font-medium text-foreground tabular-nums">{formatINR(report.totalRefunded)}</strong>
          </span>
          <span>
            High/Urgent Tickets: <strong className="font-medium text-foreground tabular-nums">{formatCount(report.highPriorityActiveTickets)}</strong>
          </span>
        </div>
      </div>

      {/* Growth & Revenue Charts */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ReportChartCard
          title="Customer Growth"
          rightMeta={formatCount(series.reduce((s, p) => s + p.customers, 0))}
          isEmpty={!hasSeries}
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={series} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="overviewCustGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1d4ed8" stopOpacity={0.12} />
                  <stop offset="95%" stopColor="#1d4ed8" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#f1f5f9" strokeDasharray="3 3" />
              <XAxis dataKey="label" tick={REPORT_AXIS_TICK_STYLE} axisLine={{ stroke: "#e5e7eb" }} tickLine={false} />
              <YAxis allowDecimals={false} tick={REPORT_AXIS_TICK_STYLE} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={REPORT_TOOLTIP_STYLE}
                formatter={(value) => [`${Number(value)}`, "Customers"]}
              />
              <Area
                type="monotone"
                dataKey="customers"
                stroke="#1d4ed8"
                strokeWidth={2}
                fill="url(#overviewCustGrad)"
                activeDot={{ r: 4, fill: "#1d4ed8", stroke: "#ffffff", strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ReportChartCard>

        <ReportChartCard
          title="Monthly Revenue"
          rightMeta={formatINR(report.verifiedNetRevenue)}
          isEmpty={!hasSeries}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={series} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#f1f5f9" strokeDasharray="3 3" />
              <XAxis dataKey="label" tick={REPORT_AXIS_TICK_STYLE} axisLine={{ stroke: "#e5e7eb" }} tickLine={false} />
              <YAxis
                tick={REPORT_AXIS_TICK_STYLE}
                axisLine={false}
                tickLine={false}
                width={52}
                tickFormatter={(v: number) => formatINRCompact(v)}
              />
              <Tooltip
                contentStyle={REPORT_TOOLTIP_STYLE}
                cursor={{ fill: "#f8fafc" }}
                formatter={(value) => [formatINR(Number(value)), "Net revenue"]}
              />
              <Bar dataKey="verifiedRevenue" fill="#1d4ed8" radius={[4, 4, 0, 0]} maxBarSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </ReportChartCard>

        <ReportChartCard
          title="Property Growth"
          rightMeta={formatCount(series.reduce((s, p) => s + p.properties, 0))}
          isEmpty={!hasSeries}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={series} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#f1f5f9" strokeDasharray="3 3" />
              <XAxis dataKey="label" tick={REPORT_AXIS_TICK_STYLE} axisLine={{ stroke: "#e5e7eb" }} tickLine={false} />
              <YAxis allowDecimals={false} tick={REPORT_AXIS_TICK_STYLE} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={REPORT_TOOLTIP_STYLE}
                cursor={{ fill: "#f8fafc" }}
                formatter={(value) => [`${Number(value)}`, "Properties"]}
              />
              <Bar dataKey="properties" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </ReportChartCard>

        <ReportChartCard
          title="Tenant Growth"
          rightMeta={formatCount(series.reduce((s, p) => s + p.tenants, 0))}
          isEmpty={!hasSeries}
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={series} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#f1f5f9" strokeDasharray="3 3" />
              <XAxis dataKey="label" tick={REPORT_AXIS_TICK_STYLE} axisLine={{ stroke: "#e5e7eb" }} tickLine={false} />
              <YAxis allowDecimals={false} tick={REPORT_AXIS_TICK_STYLE} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={REPORT_TOOLTIP_STYLE}
                formatter={(value) => [`${Number(value)}`, "Tenants"]}
              />
              <Line
                type="monotone"
                dataKey="tenants"
                stroke="#1e40af"
                strokeWidth={2}
                dot={{ r: 3, fill: "#ffffff", stroke: "#1e40af", strokeWidth: 2 }}
                activeDot={{ r: 4, fill: "#1e40af", stroke: "#ffffff", strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ReportChartCard>

        <ReportChartCard
          title="Subscription Growth"
          rightMeta={formatCount(series.reduce((s, p) => s + p.subscriptions, 0))}
          isEmpty={!hasSeries}
          className="lg:col-span-2"
          heightClass="h-[200px]"
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={series} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="overviewSubGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#15803d" stopOpacity={0.12} />
                  <stop offset="95%" stopColor="#15803d" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#f1f5f9" strokeDasharray="3 3" />
              <XAxis dataKey="label" tick={REPORT_AXIS_TICK_STYLE} axisLine={{ stroke: "#e5e7eb" }} tickLine={false} />
              <YAxis allowDecimals={false} tick={REPORT_AXIS_TICK_STYLE} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={REPORT_TOOLTIP_STYLE}
                formatter={(value) => [`${Number(value)}`, "Subscriptions"]}
              />
              <Area
                type="monotone"
                dataKey="subscriptions"
                stroke="#15803d"
                strokeWidth={2}
                fill="url(#overviewSubGrad)"
                activeDot={{ r: 4, fill: "#15803d", stroke: "#ffffff", strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ReportChartCard>
      </div>
    </div>
  );
}
