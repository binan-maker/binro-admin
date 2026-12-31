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
  const activeMethods = report.byMethod.filter(
    (m) => m.verifiedAmount > 0 || m.refundedAmount > 0,
  );
  const series = [...report.monthlySeries];

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-brand-border bg-brand-subtle px-4 py-3 text-xs text-foreground">
        <span className="font-semibold">BinRo Subscription Revenue Only:</span>{" "}
        Only <span className="font-medium">verified</span> payments (including subsequently refunded/partially refunded entries)
        count as gross revenue. Net revenue deducts all recorded refunds. Pending, rejected, and failed payments — as well as
        PG tenant rent and deposits — are strictly excluded.
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <ReportKpiCard
          label="Verified Payments"
          value={formatCount(report.verifiedPaymentCount)}
          sublabel={rangeLabel}
        />
        <ReportKpiCard
          label="Gross Verified Revenue"
          value={formatINR(report.grossVerifiedRevenue)}
          tone="brand"
        />
        <ReportKpiCard
          label="Refunds"
          value={formatINR(report.totalRefunds)}
          tone={report.totalRefunds > 0 ? "warning" : "default"}
          sublabel={`${report.refundCount} recorded refund${report.refundCount === 1 ? "" : "s"}`}
        />
        <ReportKpiCard
          label="Net Revenue"
          value={formatINR(report.netRevenue)}
          tone="success"
          sublabel="Verified minus refunds"
        />
        <ReportKpiCard
          label="Pending Amount"
          value={formatINR(report.pendingPaymentAmount)}
          tone={report.pendingPaymentCount > 0 ? "warning" : "default"}
          sublabel={`${report.pendingPaymentCount} awaiting verification`}
        />
        <ReportKpiCard
          label="Rejected Amount"
          value={formatINR(report.rejectedPaymentAmount)}
          tone={report.rejectedPaymentCount > 0 ? "error" : "default"}
          sublabel={`${report.rejectedPaymentCount} rejected · ${report.failedPaymentCount} failed`}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ReportChartCard
          title="Monthly Verified Revenue"
          subtitle="Gross verified vs. net revenue (after refunds) by month"
          isEmpty={series.length === 0}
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
                formatter={(value, name) => [formatINR(Number(value)), String(name)]}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="grossVerified" name="Gross Verified" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={26} />
              <Bar dataKey="netRevenue" name="Net Revenue" fill="#15803d" radius={[4, 4, 0, 0]} maxBarSize={26} />
            </BarChart>
          </ResponsiveContainer>
        </ReportChartCard>

        <ReportChartCard
          title="Revenue Trend"
          subtitle="Net verified BinRo subscription revenue trajectory"
          isEmpty={series.length === 0}
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={series} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
              <defs>
                <linearGradient id="revNetGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1d4ed8" stopOpacity={0.14} />
                  <stop offset="95%" stopColor="#1d4ed8" stopOpacity={0.01} />
                </linearGradient>
              </defs>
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
                formatter={(value) => [formatINR(Number(value)), "Net Revenue"]}
              />
              <Area type="monotone" dataKey="netRevenue" stroke="#1d4ed8" strokeWidth={2} fill="url(#revNetGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </ReportChartCard>

        <ReportChartCard
          title="Revenue by Payment Method"
          subtitle="Net verified revenue grouped by manual payment channel"
          isEmpty={activeMethods.length === 0}
        >
          <div className="flex h-full flex-col items-center justify-center gap-5 sm:flex-row">
            <div className="relative h-[180px] w-[180px] shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={activeMethods}
                    dataKey="netAmount"
                    nameKey="label"
                    innerRadius={52}
                    outerRadius={76}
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
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-sm font-semibold text-foreground tabular-nums">
                  {formatINRCompact(report.netRevenue)}
                </span>
                <span className="text-[10px] text-muted-foreground">Net total</span>
              </div>
            </div>
            <ul className="w-full max-w-[230px] space-y-2.5 text-xs">
              {report.byMethod.map((entry) => (
                <li key={entry.method} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-foreground">
                    <span className="h-2.5 w-2.5 rounded-[3px]" style={{ backgroundColor: entry.color }} aria-hidden="true" />
                    {entry.label}
                  </span>
                  <span className="font-mono text-muted-foreground tabular-nums">
                    {formatINR(entry.netAmount)} ({entry.count})
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </ReportChartCard>

        <ReportChartCard
          title="Refund Trend"
          subtitle="Recorded manual refunds deducted from verified revenue"
          isEmpty={series.length === 0}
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
                formatter={(value) => [formatINR(Number(value)), "Refunded"]}
              />
              <Bar dataKey="refunds" fill="#b45309" radius={[4, 4, 0, 0]} maxBarSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </ReportChartCard>

        <ReportChartCard
          title="Verified vs. Pending Payment Amounts"
          subtitle="Unverified, refunded, and rejected amounts shown separately from received revenue"
          isEmpty={report.verifiedVsPending.every((item) => item.amount === 0)}
          className="lg:col-span-2"
          heightClass="h-[220px]"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={[...report.verifiedVsPending]}
              layout="vertical"
              margin={{ top: 4, right: 24, left: 16, bottom: 0 }}
            >
              <CartesianGrid horizontal={false} stroke="#eef0f3" strokeDasharray="3 3" />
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
                cursor={{ fill: "#f7f8fa" }}
                formatter={(value) => [formatINR(Number(value)), "Amount"]}
              />
              <Bar dataKey="amount" radius={[0, 4, 4, 0]} maxBarSize={26}>
                {report.verifiedVsPending.map((item) => (
                  <Cell key={item.name} fill={item.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ReportChartCard>
      </div>

      {/* Payment Ledger Table */}
      <SurfaceCard className="overflow-hidden bg-surface p-0 print-break-inside-avoid">
        <div className="border-b border-border px-5 py-4">
          <h3 className="text-sm font-semibold text-foreground">
            Subscription Payment &amp; Revenue Breakdown
          </h3>
          <p className="text-xs text-muted-foreground">
            {report.rows.length} payment record{report.rows.length === 1 ? "" : "s"} in the selected period and filters.
          </p>
        </div>

        {report.rows.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={IndianRupee}
              title="No matching payments"
              description="Adjust your date range, payment status, or method filters to inspect transactions."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-muted/60 text-xs font-medium text-muted-foreground">
                  <th className="px-5 py-3">Payment / Invoice</th>
                  <th className="px-3 py-3">Customer</th>
                  <th className="px-3 py-3">Date</th>
                  <th className="px-3 py-3">Method</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3 text-right">Amount</th>
                  <th className="px-3 py-3 text-right">Refunded</th>
                  <th className="px-5 py-3 text-right">Net Revenue Impact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {report.rows.map((row) => (
                  <tr key={row.id} className="transition-colors hover:bg-surface-muted/40">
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
                    <td className="px-3 py-3 font-mono text-xs text-muted-foreground tabular-nums">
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
                    <td className="px-3 py-3 text-right font-mono text-foreground tabular-nums">
                      {formatINR(row.amountInr)}
                    </td>
                    <td className="px-3 py-3 text-right font-mono text-warning tabular-nums">
                      {row.refundedInr > 0 ? `−${formatINR(row.refundedInr)}` : "—"}
                    </td>
                    <td className="px-5 py-3 text-right font-mono tabular-nums">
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
