"use client";

import Link from "next/link";
import { CreditCard } from "lucide-react";
import {
  Area,
  AreaChart,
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
import type { SubscriptionReport } from "@/types";
import { EmptyState, StatusTag, SurfaceCard } from "@/components/ui";
import {
  SUBSCRIPTION_BILLING_CYCLE_LABELS,
  SUBSCRIPTION_LIFECYCLE_LABELS,
  SUBSCRIPTION_LIFECYCLE_VARIANTS,
  formatCount,
  formatINR,
  formatShortDate,
} from "@/lib";
import { ReportKpiCard } from "./ReportKpiCard";
import {
  REPORT_AXIS_TICK_STYLE,
  REPORT_TOOLTIP_STYLE,
  ReportChartCard,
} from "./ReportChartCard";

interface SubscriptionReportViewProps {
  report: SubscriptionReport;
  rangeLabel: string;
}

export function SubscriptionReportView({
  report,
  rangeLabel,
}: SubscriptionReportViewProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
        <ReportKpiCard label="Total Subscriptions" value={formatCount(report.totalSubscriptions)} />
        <ReportKpiCard label="Active" value={formatCount(report.activeSubscriptions)} tone="success" />
        <ReportKpiCard label="Pending" value={formatCount(report.pendingSubscriptions)} tone="warning" />
        <ReportKpiCard
          label="Expired"
          value={formatCount(report.expiredSubscriptions)}
          tone={report.expiredSubscriptions > 0 ? "error" : "default"}
        />
        <ReportKpiCard label="Cancelled" value={formatCount(report.cancelledSubscriptions)} />
        <ReportKpiCard
          label="Suspended"
          value={formatCount(report.suspendedSubscriptions)}
          sublabel="None in current schema"
        />
        <ReportKpiCard
          label="Renewals in Period"
          value={formatCount(report.renewalsInPeriod)}
          tone="brand"
          sublabel={rangeLabel}
        />
        <ReportKpiCard
          label="Upcoming Expirations"
          value={formatCount(report.upcomingExpirationsCount)}
          tone="warning"
        />
      </div>

      <div className="rounded-xl border border-brand-border bg-brand-subtle px-4 py-3 text-xs text-foreground">
        Subscription lifecycle status is tracked independently of payment verification status.
        Customer account suspension is tracked on customer records rather than the current
        subscription lifecycle enum (<span className="font-medium">Active / Pending / Expired / Cancelled</span>).
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ReportChartCard
          title="Subscription Status Distribution"
          subtitle="Active, pending, expired, and cancelled records"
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
                  {report.totalSubscriptions}
                </span>
                <span className="text-[11px] text-muted-foreground">Total</span>
              </div>
            </div>
            <ul className="w-full max-w-[190px] space-y-2 text-xs">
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
          title="Subscription Plan Distribution"
          subtitle="Number of subscriptions per BinRo software plan"
          isEmpty={report.byPlan.length === 0}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={[...report.byPlan]} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#eef0f3" strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={REPORT_AXIS_TICK_STYLE} axisLine={{ stroke: "#e5e7eb" }} tickLine={false} />
              <YAxis allowDecimals={false} tick={REPORT_AXIS_TICK_STYLE} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={REPORT_TOOLTIP_STYLE}
                cursor={{ fill: "#f7f8fa" }}
                formatter={(value) => [`${Number(value)} subscriptions`, "Count"]}
              />
              <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={44}>
                {report.byPlan.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ReportChartCard>

        <ReportChartCard
          title="Subscription Growth Over Time"
          subtitle="Cumulative subscriptions initiated by start date"
          isEmpty={report.growthSeries.length === 0}
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={[...report.growthSeries]} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="subCumGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1d4ed8" stopOpacity={0.14} />
                  <stop offset="95%" stopColor="#1d4ed8" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#eef0f3" strokeDasharray="3 3" />
              <XAxis dataKey="label" tick={REPORT_AXIS_TICK_STYLE} axisLine={{ stroke: "#e5e7eb" }} tickLine={false} />
              <YAxis allowDecimals={false} tick={REPORT_AXIS_TICK_STYLE} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={REPORT_TOOLTIP_STYLE}
                formatter={(value) => [`${Number(value)} subscriptions`, "Cumulative total"]}
              />
              <Area type="monotone" dataKey="cumulative" stroke="#1d4ed8" strokeWidth={2} fill="url(#subCumGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </ReportChartCard>

        <ReportChartCard
          title="Monthly Renewals"
          subtitle="Scheduled renewal counts by renewal month"
          isEmpty={report.monthlyRenewals.length === 0}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={[...report.monthlyRenewals]} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#eef0f3" strokeDasharray="3 3" />
              <XAxis dataKey="label" tick={REPORT_AXIS_TICK_STYLE} axisLine={{ stroke: "#e5e7eb" }} tickLine={false} />
              <YAxis allowDecimals={false} tick={REPORT_AXIS_TICK_STYLE} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={REPORT_TOOLTIP_STYLE}
                cursor={{ fill: "#f7f8fa" }}
                formatter={(value) => [`${Number(value)} renewals`, "Scheduled"]}
              />
              <Bar dataKey="renewals" fill="#15803d" radius={[4, 4, 0, 0]} maxBarSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </ReportChartCard>
      </div>

      {/* Upcoming Subscription Expirations Table */}
      <SurfaceCard className="overflow-hidden bg-surface p-0 print-break-inside-avoid">
        <div className="border-b border-border px-5 py-4">
          <h3 className="text-sm font-semibold text-foreground">
            Upcoming Subscription Expirations
          </h3>
          <p className="text-xs text-muted-foreground">
            Active subscriptions sorted by nearest scheduled renewal date.
          </p>
        </div>

        {report.upcomingExpirations.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={CreditCard}
              title="No upcoming expirations"
              description="No active subscriptions with future renewal dates match the current filters."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-muted/60 text-xs font-medium text-muted-foreground">
                  <th className="px-5 py-3">Subscription</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Plan</th>
                  <th className="px-4 py-3 text-right">Plan Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Renewal Date</th>
                  <th className="px-5 py-3 text-right">Days Remaining</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {report.upcomingExpirations.map((row) => (
                  <tr key={row.id} className="transition-colors hover:bg-surface-muted/40">
                    <td className="px-5 py-3">
                      <Link
                        href={`/subscriptions/${row.id}`}
                        className="font-mono text-xs font-medium text-brand hover:underline"
                      >
                        {row.id}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/customers/${row.customerId}`}
                        className="font-medium text-foreground hover:text-brand hover:underline"
                      >
                        {row.customerName}
                      </Link>
                      <p className="text-xs text-muted-foreground">{row.businessName}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-foreground">{row.planName}</p>
                      <p className="text-xs text-muted-foreground">
                        {SUBSCRIPTION_BILLING_CYCLE_LABELS[row.billingCycle]}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-foreground tabular-nums">
                      {formatINR(row.amountInr)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusTag variant={SUBSCRIPTION_LIFECYCLE_VARIANTS[row.status]}>
                        {SUBSCRIPTION_LIFECYCLE_LABELS[row.status]}
                      </StatusTag>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-foreground tabular-nums">
                      {row.renewalDate ? formatShortDate(row.renewalDate) : "—"}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-xs tabular-nums">
                      {row.daysUntilRenewal !== null ? (
                        <StatusTag variant={row.daysUntilRenewal <= 30 ? "warning" : "neutral"}>
                          {row.daysUntilRenewal}d
                        </StatusTag>
                      ) : (
                        "—"
                      )}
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
