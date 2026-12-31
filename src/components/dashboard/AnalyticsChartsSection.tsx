"use client";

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
import type { MonthlyMetricPoint } from "@/constants/demoOverview";
import { Skeleton, SurfaceCard } from "@/components/ui";
import { useMounted } from "@/hooks";
import { formatCount, formatINR, formatINRCompact } from "@/lib";

export interface SubscriptionSlice {
  name: string;
  value: number;
  color: string;
}

interface AnalyticsChartsSectionProps {
  data: readonly MonthlyMetricPoint[];
  subscriptionDistribution: readonly SubscriptionSlice[];
  rangeLabel: string;
}

const AXIS_TICK_STYLE = {
  fill: "#6b7280",
  fontSize: 11,
};

const TOOLTIP_STYLE = {
  backgroundColor: "#ffffff",
  border: "1px solid #e5e7eb",
  borderRadius: "10px",
  boxShadow: "0 10px 28px rgba(17, 24, 39, 0.08)",
  fontSize: "12px",
  color: "#111827",
  padding: "8px 12px",
};

function ChartPlaceholder() {
  return (
    <div className="flex h-[220px] flex-col justify-end gap-3 pt-4">
      <div className="flex h-full items-end gap-2">
        {[40, 55, 48, 70, 62, 85].map((_, index) => (
          <Skeleton key={index} className="flex-1 rounded-t-md" />
        ))}
      </div>
      <Skeleton className="h-3 w-full" />
    </div>
  );
}

export function AnalyticsChartsSection({
  data,
  subscriptionDistribution,
  rangeLabel,
}: AnalyticsChartsSectionProps) {
  const mounted = useMounted();
  const mutableData = [...data];
  const visibleDistribution = subscriptionDistribution.filter(
    (item) => item.value > 0,
  );
  const distributionTotal = subscriptionDistribution.reduce(
    (sum, item) => sum + item.value,
    0,
  );

  return (
    <section aria-label="Analytics" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold tracking-tight text-foreground">
          Analytics
        </h2>
        <span className="text-xs text-subtle-foreground tabular-nums">
          {rangeLabel}
        </span>
      </div>

      {/* Row 1: Growth & Verified Subscription Revenue */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <SurfaceCard className="bg-surface">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-foreground">
              Customer Growth
            </h3>
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              {formatCount(
                mutableData.reduce((sum, item) => sum + item.customers, 0),
              )}{" "}
              added
            </span>
          </div>

          {mounted ? (
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={mutableData}
                  margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="customerGrowthFill"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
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
                    dataKey="month"
                    tick={AXIS_TICK_STYLE}
                    axisLine={{ stroke: "#e5e7eb" }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={AXIS_TICK_STYLE}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    labelStyle={{ fontWeight: 600, marginBottom: 2 }}
                    formatter={(value) => [
                      `${Number(value)} customers`,
                      "New",
                    ]}
                  />
                  <Area
                    type="monotone"
                    dataKey="customers"
                    stroke="#1d4ed8"
                    strokeWidth={2}
                    fill="url(#customerGrowthFill)"
                    activeDot={{
                      r: 4,
                      fill: "#1d4ed8",
                      stroke: "#ffffff",
                      strokeWidth: 2,
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <ChartPlaceholder />
          )}
        </SurfaceCard>

        <SurfaceCard className="bg-surface">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-foreground">
              Subscription Revenue
            </h3>
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              {formatINR(
                mutableData.reduce((sum, item) => sum + item.revenue, 0),
              )}
            </span>
          </div>

          {mounted ? (
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={mutableData}
                  margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                >
                  <CartesianGrid
                    vertical={false}
                    stroke="#eef0f3"
                    strokeDasharray="3 3"
                  />
                  <XAxis
                    dataKey="month"
                    tick={AXIS_TICK_STYLE}
                    axisLine={{ stroke: "#e5e7eb" }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={AXIS_TICK_STYLE}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(value: number) => formatINRCompact(value)}
                    width={58}
                  />
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    labelStyle={{ fontWeight: 600, marginBottom: 2 }}
                    cursor={{ fill: "#f7f8fa" }}
                    formatter={(value) => [
                      formatINR(Number(value)),
                      "Net revenue",
                    ]}
                  />
                  <Bar
                    dataKey="revenue"
                    fill="#1d4ed8"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={36}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <ChartPlaceholder />
          )}
        </SurfaceCard>
      </div>

      {/* Row 2: Subscriptions, Properties, Tenants */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <SurfaceCard className="bg-surface md:col-span-2 xl:col-span-1">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-foreground">
              Subscriptions
            </h3>
          </div>

          {mounted ? (
            <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:justify-between xl:flex-col xl:gap-4">
              <div className="relative h-[170px] w-[170px] shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={visibleDistribution}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={54}
                      outerRadius={74}
                      paddingAngle={2}
                      stroke="#ffffff"
                      strokeWidth={2}
                    >
                      {visibleDistribution.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={TOOLTIP_STYLE}
                      formatter={(value, name) => [
                        `${Number(value)} plans`,
                        String(name),
                      ]}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-2xl font-semibold leading-none tracking-tight text-foreground tabular-nums">
                    {distributionTotal}
                  </span>
                  <span className="mt-1 text-[11px] text-subtle-foreground">
                    Total
                  </span>
                </div>
              </div>

              <ul className="w-full space-y-2 text-xs">
                {subscriptionDistribution.map((item) => {
                  const pct =
                    distributionTotal > 0
                      ? Math.round((item.value / distributionTotal) * 100)
                      : 0;
                  return (
                    <li
                      key={item.name}
                      className="flex items-center justify-between gap-3"
                    >
                      <span className="flex items-center gap-2 text-foreground">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-[3px]"
                          style={{ backgroundColor: item.color }}
                          aria-hidden="true"
                        />
                        <span>{item.name}</span>
                      </span>
                      <span className="font-mono text-muted-foreground tabular-nums">
                        {item.value} · {pct}%
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : (
            <ChartPlaceholder />
          )}
        </SurfaceCard>

        <SurfaceCard className="bg-surface">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-foreground">
              Property Growth
            </h3>
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              {formatCount(
                mutableData.reduce((sum, item) => sum + item.properties, 0),
              )}{" "}
              added
            </span>
          </div>

          {mounted ? (
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={mutableData}
                  margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                >
                  <CartesianGrid
                    vertical={false}
                    stroke="#eef0f3"
                    strokeDasharray="3 3"
                  />
                  <XAxis
                    dataKey="month"
                    tick={AXIS_TICK_STYLE}
                    axisLine={{ stroke: "#e5e7eb" }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={AXIS_TICK_STYLE}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    labelStyle={{ fontWeight: 600, marginBottom: 2 }}
                    cursor={{ fill: "#f7f8fa" }}
                    formatter={(value) => [
                      `${Number(value)} properties`,
                      "Added",
                    ]}
                  />
                  <Bar
                    dataKey="properties"
                    fill="#3b82f6"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={28}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <ChartPlaceholder />
          )}
        </SurfaceCard>

        <SurfaceCard className="bg-surface">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-foreground">
              Tenant Growth
            </h3>
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              {formatCount(
                mutableData.reduce((sum, item) => sum + item.tenants, 0),
              )}{" "}
              added
            </span>
          </div>

          {mounted ? (
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={mutableData}
                  margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
                >
                  <CartesianGrid
                    vertical={false}
                    stroke="#eef0f3"
                    strokeDasharray="3 3"
                  />
                  <XAxis
                    dataKey="month"
                    tick={AXIS_TICK_STYLE}
                    axisLine={{ stroke: "#e5e7eb" }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={AXIS_TICK_STYLE}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    labelStyle={{ fontWeight: 600, marginBottom: 2 }}
                    formatter={(value) => [
                      `${formatCount(Number(value))} tenants`,
                      "Added",
                    ]}
                  />
                  <Line
                    type="monotone"
                    dataKey="tenants"
                    stroke="#1e40af"
                    strokeWidth={2}
                    dot={{
                      r: 3,
                      fill: "#ffffff",
                      stroke: "#1e40af",
                      strokeWidth: 2,
                    }}
                    activeDot={{
                      r: 4,
                      fill: "#1e40af",
                      stroke: "#ffffff",
                      strokeWidth: 2,
                    }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <ChartPlaceholder />
          )}
        </SurfaceCard>
      </div>
    </section>
  );
}
