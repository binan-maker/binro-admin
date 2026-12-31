"use client";

import { useState } from "react";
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
import type { RevenueRangeKey } from "@/types";
import { Select, Skeleton, StatusTag, SurfaceCard } from "@/components/ui";
import { useCustomers } from "@/components/customers";
import { useMounted } from "@/hooks";
import {
  DEMO_REFERENCE_DATE,
  REVENUE_RANGE_OPTIONS,
  computeRevenueAnalytics,
  formatINR,
  formatINRCompact,
  getTodayIsoDate,
} from "@/lib";

const AXIS_TICK_STYLE = { fill: "#6b7280", fontSize: 11 };

const TOOLTIP_STYLE = {
  backgroundColor: "#ffffff",
  border: "1px solid #e5e7eb",
  borderRadius: "8px",
  boxShadow: "0 10px 28px rgba(17, 24, 39, 0.08)",
  fontSize: "12px",
  color: "#111827",
  padding: "8px 12px",
};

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

export function RevenueAnalyticsSection() {
  const mounted = useMounted();
  const { paymentRecords, refundRecords } = useCustomers();
  const [range, setRange] = useState<RevenueRangeKey>("6m");

  const todayIso = mounted ? getTodayIsoDate() : DEMO_REFERENCE_DATE;
  const analytics = computeRevenueAnalytics(
    paymentRecords,
    refundRecords,
    range,
    todayIso,
  );
  const methodChartData = analytics.byMethod.filter((m) => m.netAmount > 0);
  const totalMethodNet = methodChartData.reduce((s, m) => s + m.netAmount, 0);

  return (
    <section aria-label="Revenue analytics" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-semibold text-foreground">
              Revenue Analytics
            </h2>
            <StatusTag>Verified only</StatusTag>
          </div>
          <p className="text-xs text-muted-foreground">
            Net revenue = verified subscription payments minus recorded refunds.
            Pending, rejected, and failed payments are excluded.
          </p>
        </div>

        <div className="w-[164px]">
          <Select
            aria-label="Revenue analytics date range"
            value={range}
            onChange={(e) => setRange(e.target.value as RevenueRangeKey)}
            options={REVENUE_RANGE_OPTIONS}
          />
        </div>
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
