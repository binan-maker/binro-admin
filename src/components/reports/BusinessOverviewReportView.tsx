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
  const series = [...report.monthlySeries];
  const hasSeries = series.length > 0;

  return (
    <div className="space-y-6">
      {/* Platform Metrics Summary */}
      <section aria-label="Business overview summary metrics" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-foreground">
            Executive Snapshot
          </h2>
          <span className="text-xs text-muted-foreground">{rangeLabel}</span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          <ReportKpiCard
            label="Total Customers"
            value={formatCount(report.totalCustomers)}
            sublabel={`${report.activeCustomers} active accounts`}
          />
          <ReportKpiCard
            label="Active Customers"
            value={formatCount(report.activeCustomers)}
            tone="success"
            sublabel="Account status: active"
          />
          <ReportKpiCard
            label="Total Properties"
            value={formatCount(report.totalProperties)}
            sublabel={`${report.totalRooms} rooms configured`}
          />
          <ReportKpiCard
            label="Total Rooms"
            value={formatCount(report.totalRooms)}
            sublabel={`${report.totalBeds} total beds`}
          />
          <ReportKpiCard
            label="Total Beds"
            value={formatCount(report.totalBeds)}
            sublabel="All configured beds"
          />
          <ReportKpiCard
            label="Occupied Beds"
            value={formatCount(report.occupiedBeds)}
            tone="brand"
            sublabel="Status: occupied"
          />
          <ReportKpiCard
            label="Available Beds"
            value={formatCount(report.availableBeds)}
            tone="success"
            sublabel="Excludes inactive/maintenance"
          />
          <ReportKpiCard
            label="Total Tenants"
            value={formatCount(report.totalTenants)}
            sublabel="All tenant records"
          />
          <ReportKpiCard
            label="Active Subscriptions"
            value={formatCount(report.activeSubscriptions)}
            tone="brand"
            sublabel="BinRo software plans"
          />
          <ReportKpiCard
            label="Expired Subscriptions"
            value={formatCount(report.expiredSubscriptions)}
            tone={report.expiredSubscriptions > 0 ? "error" : "default"}
            sublabel="Requires renewal"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <ReportKpiCard
            label="Verified Net Revenue"
            value={formatINR(report.verifiedNetRevenue)}
            tone="success"
            sublabel={`Gross ${formatINR(report.grossVerifiedRevenue)} − ${formatINR(report.totalRefunded)} refunds (BinRo subscriptions only)`}
          />
          <ReportKpiCard
            label="Pending Payments"
            value={formatINR(report.pendingPaymentsAmount)}
            tone={report.pendingPaymentsCount > 0 ? "warning" : "default"}
            sublabel={`${report.pendingPaymentsCount} awaiting verification (excluded from revenue)`}
          />
          <ReportKpiCard
            label="Open Support Tickets"
            value={formatCount(report.openSupportTickets)}
            tone={report.openSupportTickets > 0 ? "warning" : "default"}
            sublabel={`${report.highPriorityActiveTickets} high/urgent active tickets`}
          />
        </div>
      </section>

      {/* Growth & Revenue Charts */}
      <section aria-label="Business overview charts" className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ReportChartCard
          title="Customer Growth Over Time"
          subtitle="New PG owner accounts registered per month"
          rightMeta={`Total: ${formatCount(series.reduce((s, p) => s + p.customers, 0))}`}
          isEmpty={!hasSeries}
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={series} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="overviewCustGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1d4ed8" stopOpacity={0.14} />
                  <stop offset="95%" stopColor="#1d4ed8" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#eef0f3" strokeDasharray="3 3" />
              <XAxis dataKey="label" tick={REPORT_AXIS_TICK_STYLE} axisLine={{ stroke: "#e5e7eb" }} tickLine={false} />
              <YAxis allowDecimals={false} tick={REPORT_AXIS_TICK_STYLE} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={REPORT_TOOLTIP_STYLE}
                formatter={(value) => [`${Number(value)} customers`, "New registrations"]}
              />
              <Area
                type="monotone"
                dataKey="customers"
                stroke="#1d4ed8"
                strokeWidth={2}
                fill="url(#overviewCustGrad)"
                activeDot={{ r: 5, fill: "#1d4ed8", stroke: "#ffffff", strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ReportChartCard>

        <ReportChartCard
          title="Monthly Verified Revenue"
          subtitle="Net BinRo subscription revenue (excludes pending, rejected & PG rent)"
          rightMeta={formatINR(report.verifiedNetRevenue)}
          isEmpty={!hasSeries}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={series} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#eef0f3" strokeDasharray="3 3" />
              <XAxis dataKey="label" tick={REPORT_AXIS_TICK_STYLE} axisLine={{ stroke: "#e5e7eb" }} tickLine={false} />
              <YAxis
                tick={REPORT_AXIS_TICK_STYLE}
                axisLine={false}
                tickLine={false}
                width={58}
                tickFormatter={(v: number) => formatINRCompact(v)}
              />
              <Tooltip
                contentStyle={REPORT_TOOLTIP_STYLE}
                cursor={{ fill: "#f7f8fa" }}
                formatter={(value) => [formatINR(Number(value)), "Net verified revenue"]}
              />
              <Bar dataKey="verifiedRevenue" fill="#1d4ed8" radius={[4, 4, 0, 0]} maxBarSize={36} />
            </BarChart>
          </ResponsiveContainer>
        </ReportChartCard>

        <ReportChartCard
          title="Property Growth Over Time"
          subtitle="PG properties registered each month"
          rightMeta={`Total: ${formatCount(series.reduce((s, p) => s + p.properties, 0))}`}
          isEmpty={!hasSeries}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={series} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#eef0f3" strokeDasharray="3 3" />
              <XAxis dataKey="label" tick={REPORT_AXIS_TICK_STYLE} axisLine={{ stroke: "#e5e7eb" }} tickLine={false} />
              <YAxis allowDecimals={false} tick={REPORT_AXIS_TICK_STYLE} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={REPORT_TOOLTIP_STYLE}
                cursor={{ fill: "#f7f8fa" }}
                formatter={(value) => [`${Number(value)} properties`, "Registered"]}
              />
              <Bar dataKey="properties" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </ReportChartCard>

        <ReportChartCard
          title="Tenant Growth Over Time"
          subtitle="Tenant records created by joining month"
          rightMeta={`Total: ${formatCount(series.reduce((s, p) => s + p.tenants, 0))}`}
          isEmpty={!hasSeries}
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={series} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#eef0f3" strokeDasharray="3 3" />
              <XAxis dataKey="label" tick={REPORT_AXIS_TICK_STYLE} axisLine={{ stroke: "#e5e7eb" }} tickLine={false} />
              <YAxis allowDecimals={false} tick={REPORT_AXIS_TICK_STYLE} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={REPORT_TOOLTIP_STYLE}
                formatter={(value) => [`${Number(value)} tenants`, "Joined"]}
              />
              <Line
                type="monotone"
                dataKey="tenants"
                stroke="#1e40af"
                strokeWidth={2}
                dot={{ r: 3, fill: "#ffffff", stroke: "#1e40af", strokeWidth: 2 }}
                activeDot={{ r: 5, fill: "#1e40af", stroke: "#ffffff", strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ReportChartCard>

        <ReportChartCard
          title="Subscription Growth"
          subtitle="BinRo subscription records initiated per month"
          rightMeta={`Total: ${formatCount(series.reduce((s, p) => s + p.subscriptions, 0))}`}
          isEmpty={!hasSeries}
          className="lg:col-span-2"
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={series} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="overviewSubGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#15803d" stopOpacity={0.14} />
                  <stop offset="95%" stopColor="#15803d" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#eef0f3" strokeDasharray="3 3" />
              <XAxis dataKey="label" tick={REPORT_AXIS_TICK_STYLE} axisLine={{ stroke: "#e5e7eb" }} tickLine={false} />
              <YAxis allowDecimals={false} tick={REPORT_AXIS_TICK_STYLE} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={REPORT_TOOLTIP_STYLE}
                formatter={(value) => [`${Number(value)} subscriptions`, "Started"]}
              />
              <Area
                type="monotone"
                dataKey="subscriptions"
                stroke="#15803d"
                strokeWidth={2}
                fill="url(#overviewSubGrad)"
                activeDot={{ r: 5, fill: "#15803d", stroke: "#ffffff", strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ReportChartCard>
      </section>
    </div>
  );
}
