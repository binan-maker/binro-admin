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
  void rangeLabel;

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <ReportKpiCard label="Total Subscriptions" value={formatCount(report.totalSubscriptions)} />
          <ReportKpiCard label="Active" value={formatCount(report.activeSubscriptions)} tone="success" />
          <ReportKpiCard
            label="Expired"
            value={formatCount(report.expiredSubscriptions)}
            tone={report.expiredSubscriptions > 0 ? "error" : "default"}
          />
          <ReportKpiCard
            label="Upcoming Expirations"
            value={formatCount(report.upcomingExpirationsCount)}
            tone={report.upcomingExpirationsCount > 0 ? "warning" : "default"}
          />
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 px-1 text-xs text-muted-foreground">
          <span>
            Pending: <strong className="font-medium text-foreground tabular-nums">{formatCount(report.pendingSubscriptions)}</strong>
          </span>
          <span>
            Cancelled: <strong className="font-medium text-foreground tabular-nums">{formatCount(report.cancelledSubscriptions)}</strong>
          </span>
          <span>
            Renewals in Period: <strong className="font-medium text-foreground tabular-nums">{formatCount(report.renewalsInPeriod)}</strong>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ReportChartCard
          title="Subscription Status"
          isEmpty={report.byStatus.length === 0}
        >
          <div className="flex h-full flex-col items-center justify-center gap-5 sm:flex-row">
            <div className="relative h-[168px] w-[168px] shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[...report.byStatus]}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={50}
                    outerRadius={74}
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
                  {report.totalSubscriptions}
                </span>
              </div>
            </div>
            <ul className="w-full max-w-[180px] space-y-2 text-xs">
              {report.byStatus.map((entry) => (
                <li key={entry.name} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-foreground">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} aria-hidden="true" />
                    {entry.name}
                  </span>
                  <span className="text-muted-foreground tabular-nums">{entry.value}</span>
                </li>
              ))}
            </ul>
          </div>
        </ReportChartCard>

        <ReportChartCard
          title="Plans"
          isEmpty={report.byPlan.length === 0}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={[...report.byPlan]} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#f1f5f9" strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={REPORT_AXIS_TICK_STYLE} axisLine={{ stroke: "#e5e7eb" }} tickLine={false} />
              <YAxis allowDecimals={false} tick={REPORT_AXIS_TICK_STYLE} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={REPORT_TOOLTIP_STYLE}
                cursor={{ fill: "#f8fafc" }}
                formatter={(value) => [`${Number(value)}`, "Subscriptions"]}
              />
              <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={40}>
                {report.byPlan.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ReportChartCard>

        <ReportChartCard
          title="Subscription Growth"
          isEmpty={report.growthSeries.length === 0}
          heightClass="h-[210px]"
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={[...report.growthSeries]} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="subCumGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1d4ed8" stopOpacity={0.12} />
                  <stop offset="95%" stopColor="#1d4ed8" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#f1f5f9" strokeDasharray="3 3" />
              <XAxis dataKey="label" tick={REPORT_AXIS_TICK_STYLE} axisLine={{ stroke: "#e5e7eb" }} tickLine={false} />
              <YAxis allowDecimals={false} tick={REPORT_AXIS_TICK_STYLE} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={REPORT_TOOLTIP_STYLE}
                formatter={(value) => [`${Number(value)}`, "Subscriptions"]}
              />
              <Area type="monotone" dataKey="cumulative" stroke="#1d4ed8" strokeWidth={2} fill="url(#subCumGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </ReportChartCard>

        <ReportChartCard
          title="Monthly Renewals"
          isEmpty={report.monthlyRenewals.length === 0}
          heightClass="h-[210px]"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={[...report.monthlyRenewals]} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#f1f5f9" strokeDasharray="3 3" />
              <XAxis dataKey="label" tick={REPORT_AXIS_TICK_STYLE} axisLine={{ stroke: "#e5e7eb" }} tickLine={false} />
              <YAxis allowDecimals={false} tick={REPORT_AXIS_TICK_STYLE} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={REPORT_TOOLTIP_STYLE}
                cursor={{ fill: "#f8fafc" }}
                formatter={(value) => [`${Number(value)}`, "Renewals"]}
              />
              <Bar dataKey="renewals" fill="#15803d" radius={[4, 4, 0, 0]} maxBarSize={30} />
            </BarChart>
          </ResponsiveContainer>
        </ReportChartCard>
      </div>

      <SurfaceCard className="overflow-hidden border-border/80 bg-surface p-0 shadow-none print-break-inside-avoid">
        <div className="flex items-center justify-between border-b border-border/80 px-5 py-3.5">
          <h3 className="text-sm font-medium text-foreground">Upcoming Expirations</h3>
          <span className="text-xs text-muted-foreground tabular-nums">
            {report.upcomingExpirations.length}
          </span>
        </div>

        {report.upcomingExpirations.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={CreditCard}
              title="No upcoming expirations"
              description="Try adjusting or resetting filters."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border/80 bg-surface-muted/40 text-xs font-medium text-muted-foreground">
                  <th className="px-5 py-3">Subscription</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Plan</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Renewal</th>
                  <th className="px-5 py-3 text-right">Remaining</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {report.upcomingExpirations.map((row) => (
                  <tr key={row.id} className="transition-colors hover:bg-surface-muted/35">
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
                    <td className="px-4 py-3 text-right text-foreground tabular-nums">
                      {formatINR(row.amountInr)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusTag variant={SUBSCRIPTION_LIFECYCLE_VARIANTS[row.status]}>
                        {SUBSCRIPTION_LIFECYCLE_LABELS[row.status]}
                      </StatusTag>
                    </td>
                    <td className="px-4 py-3 text-xs text-foreground tabular-nums">
                      {row.renewalDate ? formatShortDate(row.renewalDate) : "—"}
                    </td>
                    <td className="px-5 py-3 text-right text-xs tabular-nums">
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
