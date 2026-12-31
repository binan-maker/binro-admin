"use client";

import Link from "next/link";
import { IndianRupee } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { RevenueReport } from "@/types";
import { EmptyState, StatusTag, SurfaceCard } from "@/components/ui";
import {
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  PAYMENT_STATUS_VARIANTS,
  formatCount,
  formatINR,
  formatINRCompact,
  formatShortDate,
} from "@/lib";
import { ReportKpiCard } from "./ReportKpiCard";
import {
  REPORT_AXIS_TICK_STYLE,
  REPORT_TOOLTIP_STYLE,
  ReportChartCard,
} from "./ReportChartCard";

interface RevenueReportViewProps {
  report: RevenueReport;
  rangeLabel: string;
}

export function RevenueReportView({
  report,
  rangeLabel,
}: RevenueReportViewProps) {
  void rangeLabel;
  const activeMethods = report.byMethod.filter(
    (m) => m.verifiedAmount > 0 || m.refundedAmount > 0,
  );
  const series = [...report.monthlySeries];

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <ReportKpiCard
            label="Net Revenue"
            value={formatINR(report.netRevenue)}
            tone="success"
          />
          <ReportKpiCard
            label="Gross Verified"
            value={formatINR(report.grossVerifiedRevenue)}
            tone="brand"
          />
          <ReportKpiCard
            label="Refunds"
            value={formatINR(report.totalRefunds)}
            tone={report.totalRefunds > 0 ? "warning" : "default"}
          />
          <ReportKpiCard
            label="Pending"
            value={formatINR(report.pendingPaymentAmount)}
            tone={report.pendingPaymentCount > 0 ? "warning" : "default"}
          />
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 px-1 text-xs text-muted-foreground">
          <span>
            Verified Payments: <strong className="font-medium text-foreground tabular-nums">{formatCount(report.verifiedPaymentCount)}</strong>
          </span>
          <span>
            Pending Count: <strong className="font-medium text-foreground tabular-nums">{formatCount(report.pendingPaymentCount)}</strong>
          </span>
          <span>
            Refund Count: <strong className="font-medium text-foreground tabular-nums">{formatCount(report.refundCount)}</strong>
          </span>
          <span>
            Rejected: <strong className="font-medium text-foreground tabular-nums">{formatINR(report.rejectedPaymentAmount)}</strong>
          </span>
          <span>
            Failed: <strong className="font-medium text-foreground tabular-nums">{formatINR(report.failedPaymentAmount)}</strong>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ReportChartCard
          title="Monthly Revenue"
          isEmpty={series.length === 0}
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
                formatter={(value, name) => [formatINR(Number(value)), String(name)]}
              />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="grossVerified" name="Gross" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={24} />
              <Bar dataKey="netRevenue" name="Net" fill="#15803d" radius={[4, 4, 0, 0]} maxBarSize={24} />
            </BarChart>
          </ResponsiveContainer>
        </ReportChartCard>

        <ReportChartCard
          title="Revenue Trend"
          isEmpty={series.length === 0}
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={series} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
              <defs>
                <linearGradient id="revNetGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1d4ed8" stopOpacity={0.12} />
                  <stop offset="95%" stopColor="#1d4ed8" stopOpacity={0.01} />
                </linearGradient>
              </defs>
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
                formatter={(value) => [formatINR(Number(value)), "Net revenue"]}
              />
              <Area type="monotone" dataKey="netRevenue" stroke="#1d4ed8" strokeWidth={2} fill="url(#revNetGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </ReportChartCard>

        <ReportChartCard
          title="By Payment Method"
          isEmpty={activeMethods.length === 0}
          heightClass="h-[210px]"
        >
          <div className="flex h-full flex-col items-center justify-center gap-5 sm:flex-row">
            <div className="relative h-[160px] w-[160px] shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={activeMethods}
                    dataKey="netAmount"
                    nameKey="label"
                    innerRadius={48}
                    outerRadius={70}
                    paddingAngle={2}
                    stroke="#ffffff"
                    strokeWidth={2}
                  >
                    {activeMethods.map((entry) => (
                      <Cell key={entry.method} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={REPORT_TOOLTIP_STYLE}
                    formatter={(value, name) => [formatINR(Number(value)), String(name)]}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xs font-semibold text-foreground tabular-nums">
                  {formatINRCompact(report.netRevenue)}
                </span>
              </div>
            </div>
            <ul className="w-full max-w-[210px] space-y-2 text-xs">
              {report.byMethod.map((entry) => (
                <li key={entry.method} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-foreground">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} aria-hidden="true" />
                    {entry.label}
                  </span>
                  <span className="text-muted-foreground tabular-nums">
                    {formatINR(entry.netAmount)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </ReportChartCard>

        <ReportChartCard
          title="Refund Trend"
          isEmpty={series.length === 0}
          heightClass="h-[210px]"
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
                formatter={(value) => [formatINR(Number(value)), "Refunded"]}
              />
              <Bar dataKey="refunds" fill="#b45309" radius={[4, 4, 0, 0]} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </ReportChartCard>

        <ReportChartCard
          title="Verified vs. Pending"
          isEmpty={report.verifiedVsPending.every((item) => item.amount === 0)}
          className="lg:col-span-2"
          heightClass="h-[200px]"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={[...report.verifiedVsPending]}
              layout="vertical"
              margin={{ top: 4, right: 24, left: 16, bottom: 0 }}
            >
              <CartesianGrid horizontal={false} stroke="#f1f5f9" strokeDasharray="3 3" />
              <XAxis
                type="number"
                tick={REPORT_AXIS_TICK_STYLE}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: number) => formatINRCompact(v)}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={150}
                tick={REPORT_AXIS_TICK_STYLE}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={REPORT_TOOLTIP_STYLE}
                cursor={{ fill: "#f8fafc" }}
                formatter={(value) => [formatINR(Number(value)), "Amount"]}
              />
              <Bar dataKey="amount" radius={[0, 4, 4, 0]} maxBarSize={22}>
                {report.verifiedVsPending.map((item) => (
                  <Cell key={item.name} fill={item.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ReportChartCard>
      </div>

      <SurfaceCard className="overflow-hidden border-border/80 bg-surface p-0 shadow-none print-break-inside-avoid">
        <div className="flex items-center justify-between border-b border-border/80 px-5 py-3.5">
          <h3 className="text-sm font-medium text-foreground">Payments</h3>
          <span className="text-xs text-muted-foreground tabular-nums">
            {report.rows.length}
          </span>
        </div>

        {report.rows.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={IndianRupee}
              title="No matching payments"
              description="Try adjusting or resetting filters."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border/80 bg-surface-muted/40 text-xs font-medium text-muted-foreground">
                  <th className="px-5 py-3">Payment</th>
                  <th className="px-3 py-3">Customer</th>
                  <th className="px-3 py-3">Date</th>
                  <th className="px-3 py-3">Method</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3 text-right">Amount</th>
                  <th className="px-3 py-3 text-right">Refunded</th>
                  <th className="px-5 py-3 text-right">Net Impact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {report.rows.map((row) => (
                  <tr key={row.id} className="transition-colors hover:bg-surface-muted/35">
                    <td className="px-5 py-3">
                      <Link
                        href={`/payments/${row.id}`}
                        className="font-mono text-xs font-medium text-brand hover:underline"
                      >
                        {row.id}
                      </Link>
                      <p className="font-mono text-[11px] text-subtle-foreground">
                        {row.invoiceRef}
                      </p>
                    </td>
                    <td className="px-3 py-3">
                      <p className="font-medium text-foreground">{row.customerName}</p>
                      <p className="text-xs text-muted-foreground">{row.businessName}</p>
                    </td>
                    <td className="px-3 py-3 text-xs text-muted-foreground tabular-nums">
                      {formatShortDate(row.paymentDate)}
                    </td>
                    <td className="px-3 py-3 text-xs text-foreground">
                      {PAYMENT_METHOD_LABELS[row.method]}
                    </td>
                    <td className="px-3 py-3">
                      <StatusTag variant={PAYMENT_STATUS_VARIANTS[row.status]}>
                        {PAYMENT_STATUS_LABELS[row.status]}
                      </StatusTag>
                    </td>
                    <td className="px-3 py-3 text-right text-foreground tabular-nums">
                      {formatINR(row.amountInr)}
                    </td>
                    <td className="px-3 py-3 text-right text-warning tabular-nums">
                      {row.refundedInr > 0 ? `−${formatINR(row.refundedInr)}` : "—"}
                    </td>
                    <td className="px-5 py-3 text-right tabular-nums">
                      {row.countedAsRevenue ? (
                        <span className="font-medium text-success">
                          {formatINR(row.netImpactInr)}
                        </span>
                      ) : (
                        <span className="text-xs text-subtle-foreground">Excluded</span>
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
