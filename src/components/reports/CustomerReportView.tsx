"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, ArrowUpDown, Users } from "lucide-react";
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
import type {
  CustomerReport,
  CustomerReportSortField,
  SortDirection,
} from "@/types";
import { EmptyState, StatusTag, SurfaceCard } from "@/components/ui";
import {
  ACCOUNT_STATUS_LABELS,
  ACCOUNT_STATUS_VARIANTS,
  SUBSCRIPTION_STATUS_LABELS,
  SUBSCRIPTION_STATUS_VARIANTS,
  formatCount,
  formatShortDate,
} from "@/lib";
import { ReportKpiCard } from "./ReportKpiCard";
import {
  REPORT_AXIS_TICK_STYLE,
  REPORT_TOOLTIP_STYLE,
  ReportChartCard,
} from "./ReportChartCard";

interface CustomerReportViewProps {
  report: CustomerReport;
  rangeLabel: string;
}

export function CustomerReportView({
  report,
  rangeLabel,
}: CustomerReportViewProps) {
  const [sortField, setSortField] =
    useState<CustomerReportSortField>("joinedDate");
  const [sortDir, setSortDir] = useState<SortDirection>("desc");

  const handleSort = (field: CustomerReportSortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir(field === "joinedDate" || field === "propertyCount" ? "desc" : "asc");
    }
  };

  const renderSortIcon = (field: CustomerReportSortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-subtle-foreground" aria-hidden="true" />;
    }
    return sortDir === "asc" ? (
      <ArrowUp className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
    );
  };

  const sortedRows = [...report.rows].sort((a, b) => {
    let cmp = 0;
    if (sortField === "ownerName") {
      cmp = a.customer.ownerName.localeCompare(b.customer.ownerName);
    } else if (sortField === "businessName") {
      cmp = a.customer.businessName.localeCompare(b.customer.businessName);
    } else if (sortField === "propertyCount") {
      cmp = a.propertyCount - b.propertyCount;
    } else if (sortField === "subscriptionStatus") {
      cmp = a.subscriptionStatus.localeCompare(b.subscriptionStatus);
    } else if (sortField === "accountStatus") {
      cmp = a.accountStatus.localeCompare(b.accountStatus);
    } else {
      cmp = a.joinedDate.localeCompare(b.joinedDate);
    }
    return sortDir === "asc" ? cmp : -cmp;
  });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
        <ReportKpiCard label="Total Customers" value={formatCount(report.totalCustomers)} />
        <ReportKpiCard
          label="New in Period"
          value={formatCount(report.newCustomersInPeriod)}
          tone="brand"
          sublabel={rangeLabel}
        />
        <ReportKpiCard
          label="Active"
          value={formatCount(report.activeCustomers)}
          tone="success"
        />
        <ReportKpiCard
          label="Inactive"
          value={formatCount(report.inactiveCustomers)}
        />
        <ReportKpiCard
          label="Active Subscriptions"
          value={formatCount(report.activeSubscriptions)}
          tone="brand"
        />
        <ReportKpiCard
          label="Expired Subscriptions"
          value={formatCount(report.expiredSubscriptions)}
          tone={report.expiredSubscriptions > 0 ? "error" : "default"}
        />
        <ReportKpiCard
          label="Awaiting Onboarding"
          value={formatCount(report.awaitingOnboarding)}
          tone={report.awaitingOnboarding > 0 ? "warning" : "default"}
        />
      </div>

      {/* Trend & Breakdown Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ReportChartCard
          title="Customer Growth Trend"
          subtitle="Cumulative PG owner accounts over time"
          isEmpty={report.growthSeries.length === 0}
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={[...report.growthSeries]} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="custCumGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1d4ed8" stopOpacity={0.14} />
                  <stop offset="95%" stopColor="#1d4ed8" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#eef0f3" strokeDasharray="3 3" />
              <XAxis dataKey="label" tick={REPORT_AXIS_TICK_STYLE} axisLine={{ stroke: "#e5e7eb" }} tickLine={false} />
              <YAxis allowDecimals={false} tick={REPORT_AXIS_TICK_STYLE} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={REPORT_TOOLTIP_STYLE}
                formatter={(value) => [`${Number(value)} customers`, "Cumulative total"]}
              />
              <Area
                type="monotone"
                dataKey="cumulative"
                stroke="#1d4ed8"
                strokeWidth={2}
                fill="url(#custCumGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </ReportChartCard>

        <ReportChartCard
          title="Customers by State"
          subtitle="Geographic distribution from registered business addresses"
          isEmpty={report.byState.length === 0}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={[...report.byState]}
              layout="vertical"
              margin={{ top: 4, right: 18, left: 20, bottom: 0 }}
            >
              <CartesianGrid horizontal={false} stroke="#eef0f3" strokeDasharray="3 3" />
              <XAxis type="number" allowDecimals={false} tick={REPORT_AXIS_TICK_STYLE} axisLine={false} tickLine={false} />
              <YAxis
                type="category"
                dataKey="name"
                width={96}
                tick={REPORT_AXIS_TICK_STYLE}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={REPORT_TOOLTIP_STYLE}
                cursor={{ fill: "#f7f8fa" }}
                formatter={(value) => [`${Number(value)} customers`, "Count"]}
              />
              <Bar dataKey="value" radius={[0, 4, 4, 0]} maxBarSize={24}>
                {report.byState.map((item) => (
                  <Cell key={item.name} fill={item.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ReportChartCard>

        <ReportChartCard
          title="Account Status Breakdown"
          subtitle="Active, inactive, and suspended customer accounts"
          isEmpty={report.byAccountStatus.length === 0}
          heightClass="h-[220px]"
        >
          <div className="flex h-full flex-col items-center justify-center gap-4 sm:flex-row">
            <div className="h-[175px] w-[175px] shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[...report.byAccountStatus]}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={50}
                    outerRadius={74}
                    paddingAngle={2}
                    stroke="#ffffff"
                    strokeWidth={2}
                  >
                    {report.byAccountStatus.map((item) => (
                      <Cell key={item.name} fill={item.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={REPORT_TOOLTIP_STYLE} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="w-full max-w-[200px] space-y-2 text-xs">
              {report.byAccountStatus.map((item) => (
                <li key={item.name} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-foreground">
                    <span
                      className="h-2.5 w-2.5 rounded-[3px]"
                      style={{ backgroundColor: item.color }}
                      aria-hidden="true"
                    />
                    {item.name}
                  </span>
                  <span className="font-mono text-muted-foreground tabular-nums">
                    {item.value}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </ReportChartCard>

        <ReportChartCard
          title="Subscription Status & Registration Period"
          subtitle="Customer registrations grouped by quarter"
          isEmpty={report.byRegistrationPeriod.length === 0}
          heightClass="h-[220px]"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={[...report.byRegistrationPeriod]} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#eef0f3" strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={REPORT_AXIS_TICK_STYLE} axisLine={{ stroke: "#e5e7eb" }} tickLine={false} />
              <YAxis allowDecimals={false} tick={REPORT_AXIS_TICK_STYLE} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={REPORT_TOOLTIP_STYLE}
                cursor={{ fill: "#f7f8fa" }}
                formatter={(value) => [`${Number(value)} customers`, "Registered"]}
              />
              <Bar dataKey="value" fill="#1d4ed8" radius={[4, 4, 0, 0]} maxBarSize={36} />
            </BarChart>
          </ResponsiveContainer>
        </ReportChartCard>
      </div>

      {/* Subscription Status Pills Strip */}
      <SurfaceCard className="bg-surface p-4 print-break-inside-avoid">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-foreground">
              Customer Subscription Status Distribution
            </h3>
            <p className="text-xs text-muted-foreground">
              Customer account status is tracked independently of subscription status.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {report.bySubscriptionStatus.map((item) => (
              <div
                key={item.name}
                className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs"
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: item.color }}
                  aria-hidden="true"
                />
                <span className="text-muted-foreground">{item.name}:</span>
                <span className="font-mono font-semibold text-foreground tabular-nums">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </SurfaceCard>

      {/* Customer Report Table */}
      <SurfaceCard className="overflow-hidden bg-surface p-0 print-break-inside-avoid">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
          <div>
            <h3 className="text-sm font-semibold text-foreground">
              Customer Report Table
            </h3>
            <p className="text-xs text-muted-foreground">
              {sortedRows.length} customer{sortedRows.length === 1 ? "" : "s"} matching filters
            </p>
          </div>
        </div>

        {sortedRows.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Users}
              title="No matching customers"
              description="Try adjusting or resetting your filters to inspect customer records."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-muted/60 text-xs font-medium text-muted-foreground">
                  <th className="px-5 py-3">
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 hover:text-foreground"
                      onClick={() => handleSort("ownerName")}
                    >
                      Customer {renderSortIcon("ownerName")}
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 hover:text-foreground"
                      onClick={() => handleSort("businessName")}
                    >
                      Business Name {renderSortIcon("businessName")}
                    </button>
                  </th>
                  <th className="px-4 py-3 text-right">
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 hover:text-foreground"
                      onClick={() => handleSort("propertyCount")}
                    >
                      Properties {renderSortIcon("propertyCount")}
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 hover:text-foreground"
                      onClick={() => handleSort("subscriptionStatus")}
                    >
                      Subscription Status {renderSortIcon("subscriptionStatus")}
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 hover:text-foreground"
                      onClick={() => handleSort("accountStatus")}
                    >
                      Account Status {renderSortIcon("accountStatus")}
                    </button>
                  </th>
                  <th className="px-5 py-3 text-right">
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 hover:text-foreground"
                      onClick={() => handleSort("joinedDate")}
                    >
                      Joined Date {renderSortIcon("joinedDate")}
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {sortedRows.map((row) => (
                  <tr
                    key={row.customer.id}
                    className="transition-colors hover:bg-surface-muted/40"
                  >
                    <td className="px-5 py-3">
                      <Link
                        href={`/customers/${row.customer.id}`}
                        className="font-medium text-foreground hover:text-brand hover:underline"
                      >
                        {row.customer.ownerName}
                      </Link>
                      <p className="font-mono text-[11px] text-subtle-foreground">
                        {row.customer.id}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-foreground">
                      <p>{row.customer.businessName}</p>
                      <p className="text-xs text-muted-foreground">
                        {row.customer.city}, {row.customer.state}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-foreground">
                      {row.propertyCount}
                    </td>
                    <td className="px-4 py-3">
                      <StatusTag variant={SUBSCRIPTION_STATUS_VARIANTS[row.subscriptionStatus]}>
                        {SUBSCRIPTION_STATUS_LABELS[row.subscriptionStatus]}
                      </StatusTag>
                    </td>
                    <td className="px-4 py-3">
                      <StatusTag variant={ACCOUNT_STATUS_VARIANTS[row.accountStatus]}>
                        {ACCOUNT_STATUS_LABELS[row.accountStatus]}
                      </StatusTag>
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-xs text-muted-foreground tabular-nums">
                      {formatShortDate(row.joinedDate)}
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
