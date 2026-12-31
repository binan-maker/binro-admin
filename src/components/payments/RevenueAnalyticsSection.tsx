"use client";

import { useMemo, useState } from "react";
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
import type { PaymentMethod } from "@/types";
import {
  DateRangePicker,
  Skeleton,
  SurfaceCard,
  type CustomDateRangeValue,
} from "@/components/ui";
import { useCustomers } from "@/components/customers";
import { useMounted } from "@/hooks";
import {
  PAYMENT_METHOD_COLORS,
  PAYMENT_METHOD_LABELS,
  formatINR,
  formatINRCompact,
  isReceivedRevenueStatus,
} from "@/lib";

const AXIS_TICK_STYLE = { fill: "#6b7280", fontSize: 11 };

const TOOLTIP_STYLE = {
  backgroundColor: "#ffffff",
  border: "1px solid #e5e7eb",
  borderRadius: "10px",
  boxShadow: "0 10px 28px rgba(17, 24, 39, 0.08)",
  fontSize: "12px",
  color: "#111827",
  padding: "8px 12px",
};

const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

function ChartSkeleton() {
  return (
    <div className="flex h-[240px] flex-col justify-end gap-3 pt-4">
      <div className="flex h-full items-end gap-2">
        {[35, 52, 44, 68, 60, 82].map((_, idx) => (
          <Skeleton key={idx} className="flex-1 rounded-t-md" />
        ))}
      </div>
      <Skeleton className="h-3 w-full" />
    </div>
  );
}

function buildMonths(startIso: string, endIso: string) {
  const [sy, sm] = startIso.split("-").map(Number);
  const [ey, em] = endIso.split("-").map(Number);
  if (!sy || !sm || !ey || !em) return [];
  const buckets: { key: string; label: string }[] = [];
  let y = sy;
  let m = sm;
  let guard = 0;
  while ((y < ey || (y === ey && m <= em)) && guard < 36) {
    buckets.push({
      key: `${y}-${String(m).padStart(2, "0")}`,
      label: `${SHORT_MONTHS[m - 1]} ${String(y).slice(2)}`,
    });
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
    guard += 1;
  }
  return buckets;
}

export function RevenueAnalyticsSection() {
  const mounted = useMounted();
  const { paymentRecords, refundRecords } = useCustomers();
  const [dateRange, setDateRange] = useState<CustomDateRangeValue>({
    startDate: "2026-07-01",
    endDate: "2026-12-31",
  });

  const analytics = useMemo(() => {
    const inRange = (d: string) =>
      d >= dateRange.startDate && d <= dateRange.endDate;

    const paymentMap = new Map(paymentRecords.map((p) => [p.id, p]));
    const verifiedPayments = paymentRecords.filter(
      (p) =>
        isReceivedRevenueStatus(p.status) &&
        inRange(p.verifiedAt ?? p.paymentDate),
    );
    const pendingPayments = paymentRecords.filter(
      (p) => p.status === "pending_verification" && inRange(p.paymentDate),
    );
    const rangedRefunds = refundRecords.filter((r) => inRange(r.refundDate));

    const grossVerified = verifiedPayments.reduce((s, p) => s + p.amountInr, 0);
    const totalRefunded = rangedRefunds.reduce((s, r) => s + r.amountInr, 0);
    const pendingAmount = pendingPayments.reduce((s, p) => s + p.amountInr, 0);

    const series = buildMonths(dateRange.startDate, dateRange.endDate).map(
      ({ key, label }) => {
        const gv = verifiedPayments
          .filter((p) => (p.verifiedAt ?? p.paymentDate).startsWith(key))
          .reduce((s, p) => s + p.amountInr, 0);
        const pen = pendingPayments
          .filter((p) => p.paymentDate.startsWith(key))
          .reduce((s, p) => s + p.amountInr, 0);
        const ref = rangedRefunds
          .filter((r) => r.refundDate.startsWith(key))
          .reduce((s, r) => s + r.amountInr, 0);
        return {
          label,
          grossVerified: gv,
          pending: pen,
          refunded: ref,
          netRevenue: Math.max(0, gv - ref),
        };
      },
    );

    const methods = (Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[]).map(
      (method) => {
        const methodPayments = verifiedPayments.filter(
          (p) => p.method === method,
        );
        const verifiedAmount = methodPayments.reduce(
          (s, p) => s + p.amountInr,
          0,
        );
        const refundedAmount = rangedRefunds
          .filter((r) => paymentMap.get(r.paymentId)?.method === method)
          .reduce((s, r) => s + r.amountInr, 0);
        return {
          method,
          label: PAYMENT_METHOD_LABELS[method],
          color: PAYMENT_METHOD_COLORS[method],
          count: methodPayments.length,
          verifiedAmount,
          refundedAmount,
          netAmount: Math.max(0, verifiedAmount - refundedAmount),
        };
      },
    );

    return {
      grossVerified,
      totalRefunded,
      netRevenue: Math.max(0, grossVerified - totalRefunded),
      pendingAmount,
      series,
      byMethod: methods,
    };
  }, [paymentRecords, refundRecords, dateRange]);

  const methodChartData = analytics.byMethod.filter((m) => m.netAmount > 0);
  const totalMethodNet = methodChartData.reduce((s, m) => s + m.netAmount, 0);

  return (
    <section aria-label="Revenue analytics" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-foreground">
          Revenue Analytics
        </h2>

        <DateRangePicker
          value={dateRange}
          onApply={setDateRange}
          ariaLabel="Revenue analytics date range"
        />
      </div>

      {/* Period Summary Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <SurfaceCard className="bg-surface p-4">
          <span className="text-xs text-muted-foreground">Gross Verified</span>
          <p className="mt-1.5 text-lg font-semibold text-foreground tabular-nums">
            {formatINR(analytics.grossVerified)}
          </p>
        </SurfaceCard>
        <SurfaceCard className="bg-surface p-4">
          <span className="text-xs text-muted-foreground">Total Refunded</span>
          <p className="mt-1.5 text-lg font-semibold text-foreground tabular-nums">
            {formatINR(analytics.totalRefunded)}
          </p>
        </SurfaceCard>
        <SurfaceCard className="bg-surface p-4">
          <span className="text-xs text-muted-foreground">Net Revenue</span>
          <p className="mt-1.5 text-lg font-semibold text-brand tabular-nums">
            {formatINR(analytics.netRevenue)}
          </p>
        </SurfaceCard>
        <SurfaceCard className="bg-surface p-4">
          <span className="text-xs text-muted-foreground">
            Pending (Excluded)
          </span>
          <p className="mt-1.5 text-lg font-semibold text-warning tabular-nums">
            {formatINR(analytics.pendingAmount)}
          </p>
        </SurfaceCard>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Net Revenue Over Time */}
        <SurfaceCard className="bg-surface">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-foreground">
              Net Revenue Received Over Time
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Monthly verified payments minus recorded refunds
            </p>
          </div>
          {mounted ? (
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={[...analytics.series]}
                  margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="netRevFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1d4ed8" stopOpacity={0.14} />
                      <stop offset="95%" stopColor="#1d4ed8" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    vertical={false}
                    stroke="#eef0f3"
                    strokeDasharray="3 3"
                  />
                  <XAxis
                    dataKey="label"
                    tick={AXIS_TICK_STYLE}
                    axisLine={{ stroke: "#e5e7eb" }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={AXIS_TICK_STYLE}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v: number) => formatINRCompact(v)}
                    width={58}
                  />
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    formatter={(val, name) => [
                      formatINR(Number(val)),
                      String(name),
                    ]}
                  />
                  <Area
                    type="monotone"
                    dataKey="netRevenue"
                    name="Net Revenue"
                    stroke="#1d4ed8"
                    strokeWidth={2}
                    fill="url(#netRevFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <ChartSkeleton />
          )}
        </SurfaceCard>

        {/* Monthly Comparison: Verified vs Pending vs Refunded */}
        <SurfaceCard className="bg-surface">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-foreground">
              Monthly Comparison: Verified vs Pending vs Refunded
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Side-by-side breakdown (pending amounts are not counted as revenue)
            </p>
          </div>
          {mounted ? (
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={[...analytics.series]}
                  margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                >
                  <CartesianGrid
                    vertical={false}
                    stroke="#eef0f3"
                    strokeDasharray="3 3"
                  />
                  <XAxis
                    dataKey="label"
                    tick={AXIS_TICK_STYLE}
                    axisLine={{ stroke: "#e5e7eb" }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={AXIS_TICK_STYLE}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v: number) => formatINRCompact(v)}
                    width={58}
                  />
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    cursor={{ fill: "#f7f8fa" }}
                    formatter={(val, name) => [
                      formatINR(Number(val)),
                      String(name),
                    ]}
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar
                    dataKey="grossVerified"
                    name="Verified"
                    fill="#1d4ed8"
                    radius={[3, 3, 0, 0]}
                    maxBarSize={24}
                  />
                  <Bar
                    dataKey="pending"
                    name="Pending"
                    fill="#f59e0b"
                    radius={[3, 3, 0, 0]}
                    maxBarSize={24}
                  />
                  <Bar
                    dataKey="refunded"
                    name="Refunded"
                    fill="#94a3b8"
                    radius={[3, 3, 0, 0]}
                    maxBarSize={24}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <ChartSkeleton />
          )}
        </SurfaceCard>
      </div>

      {/* Revenue by Payment Method */}
      <SurfaceCard className="bg-surface">
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-foreground">
            Net Verified Revenue by Payment Method
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Breakdown across UPI, Bank Transfer, Cash, and Other verified payments
          </p>
        </div>

        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-2">
          {mounted && totalMethodNet > 0 ? (
            <div className="mx-auto h-[210px] w-full max-w-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={methodChartData}
                    dataKey="netAmount"
                    nameKey="label"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={82}
                    paddingAngle={2}
                    stroke="#ffffff"
                    strokeWidth={2}
                  >
                    {methodChartData.map((item) => (
                      <Cell key={item.method} fill={item.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    formatter={(val, name) => [
                      formatINR(Number(val)),
                      String(name),
                    ]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex h-[210px] items-center justify-center rounded-lg border border-dashed border-border text-xs text-muted-foreground">
              {mounted ? "No verified payments in this range." : "Loading chart..."}
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[320px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th className="py-2 pr-3 font-medium">Method</th>
                  <th className="px-3 py-2 text-right font-medium">Verified</th>
                  <th className="px-3 py-2 text-right font-medium">Refunded</th>
                  <th className="py-2 pl-3 text-right font-medium">Net</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {analytics.byMethod.map((item) => (
                  <tr key={item.method}>
                    <td className="py-2.5 pr-3">
                      <span className="inline-flex items-center gap-2 font-medium text-foreground">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-[3px]"
                          style={{ backgroundColor: item.color }}
                          aria-hidden="true"
                        />
                        {item.label}
                        <span className="font-mono text-[11px] text-subtle-foreground">
                          ({item.count})
                        </span>
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-muted-foreground tabular-nums">
                      {formatINR(item.verifiedAmount)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-muted-foreground tabular-nums">
                      {formatINR(item.refundedAmount)}
                    </td>
                    <td className="py-2.5 pl-3 text-right font-mono font-semibold text-foreground tabular-nums">
                      {formatINR(item.netAmount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </SurfaceCard>
    </section>
  );
}
