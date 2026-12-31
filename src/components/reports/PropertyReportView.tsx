"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, ArrowUpDown, Building2 } from "lucide-react";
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
  PropertyReport,
  PropertyReportSortField,
  SortDirection,
} from "@/types";
import { EmptyState, StatusTag, SurfaceCard } from "@/components/ui";
import {
  PROPERTY_STATUS_LABELS,
  PROPERTY_STATUS_VARIANTS,
  formatCount,
} from "@/lib";
import { ReportKpiCard } from "./ReportKpiCard";
import {
  REPORT_AXIS_TICK_STYLE,
  REPORT_TOOLTIP_STYLE,
  ReportChartCard,
} from "./ReportChartCard";

interface PropertyReportViewProps {
  report: PropertyReport;
}

export function PropertyReportView({ report }: PropertyReportViewProps) {
  const [sortField, setSortField] = useState<PropertyReportSortField>("name");
  const [sortDir, setSortDir] = useState<SortDirection>("asc");

  const handleSort = (field: PropertyReportSortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir(field === "name" || field === "customerName" || field === "city" ? "asc" : "desc");
    }
  };

  const renderSortIcon = (field: PropertyReportSortField) => {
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
    if (sortField === "name") cmp = a.property.name.localeCompare(b.property.name);
    else if (sortField === "customerName") cmp = a.customerName.localeCompare(b.customerName);
    else if (sortField === "city") cmp = a.property.address.city.localeCompare(b.property.address.city);
    else if (sortField === "floors") cmp = a.floorCount - b.floorCount;
    else if (sortField === "rooms") cmp = a.roomCount - b.roomCount;
    else if (sortField === "totalBeds") cmp = a.totalBeds - b.totalBeds;
    else if (sortField === "occupiedBeds") cmp = a.occupiedBeds - b.occupiedBeds;
    else if (sortField === "availableBeds") cmp = a.availableBeds - b.availableBeds;
    else if (sortField === "occupancyRate") cmp = a.occupancyRate - b.occupancyRate;
    else cmp = a.property.status.localeCompare(b.property.status);
    return sortDir === "asc" ? cmp : -cmp;
  });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <ReportKpiCard label="Total Properties" value={formatCount(report.totalProperties)} />
        <ReportKpiCard label="Active Properties" value={formatCount(report.activeProperties)} tone="success" />
        <ReportKpiCard label="Inactive Properties" value={formatCount(report.inactiveProperties)} />
        <ReportKpiCard label="Total Floors" value={formatCount(report.totalFloors)} />
        <ReportKpiCard label="Total Rooms" value={formatCount(report.totalRooms)} />
        <ReportKpiCard label="Total Beds" value={formatCount(report.totalBeds)} />
        <ReportKpiCard label="Occupied Beds" value={formatCount(report.occupiedBeds)} tone="brand" />
        <ReportKpiCard
          label="Available Beds"
          value={formatCount(report.availableBeds)}
          tone="success"
          sublabel="Strictly status: available"
        />
        <ReportKpiCard label="Reserved Beds" value={formatCount(report.reservedBeds)} tone="warning" />
        <ReportKpiCard
          label="Maintenance Beds"
          value={formatCount(report.maintenanceBeds)}
          tone={report.maintenanceBeds > 0 ? "error" : "default"}
          sublabel={`${report.inactiveBeds} inactive (not counted as available)`}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ReportChartCard
          title="Bed Occupancy Distribution"
          subtitle="Live bed statuses across filtered properties"
          isEmpty={report.bedDistribution.length === 0}
        >
          <div className="flex h-full flex-col items-center justify-center gap-5 sm:flex-row">
            <div className="relative h-[185px] w-[185px] shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[...report.bedDistribution]}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={2}
                    stroke="#ffffff"
                    strokeWidth={2}
                  >
                    {report.bedDistribution.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={REPORT_TOOLTIP_STYLE}
                    formatter={(value, name) => [`${Number(value)} beds`, String(name)]}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-xl font-semibold text-foreground tabular-nums">
                  {report.totalBeds}
                </span>
                <span className="text-[11px] text-muted-foreground">Total beds</span>
              </div>
            </div>
            <ul className="w-full max-w-[200px] space-y-2 text-xs">
              {report.bedDistribution.map((entry) => (
                <li key={entry.name} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-foreground">
                    <span
                      className="h-2.5 w-2.5 rounded-[3px]"
                      style={{ backgroundColor: entry.color }}
                      aria-hidden="true"
                    />
                    {entry.name}
                  </span>
                  <span className="font-mono text-muted-foreground tabular-nums">
                    {entry.value}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </ReportChartCard>

        <ReportChartCard
          title="Properties by Location"
          subtitle="Distribution across registered cities"
          isEmpty={report.byLocation.length === 0}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={[...report.byLocation]}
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
                formatter={(value) => [`${Number(value)} properties`, "Count"]}
              />
              <Bar dataKey="value" radius={[0, 4, 4, 0]} maxBarSize={24}>
                {report.byLocation.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ReportChartCard>

        <ReportChartCard
          title="Properties by Status"
          subtitle="Active, under setup, and inactive buildings"
          isEmpty={report.byStatus.length === 0}
          heightClass="h-[220px]"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={[...report.byStatus]} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#eef0f3" strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={REPORT_AXIS_TICK_STYLE} axisLine={{ stroke: "#e5e7eb" }} tickLine={false} />
              <YAxis allowDecimals={false} tick={REPORT_AXIS_TICK_STYLE} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={REPORT_TOOLTIP_STYLE}
                cursor={{ fill: "#f7f8fa" }}
                formatter={(value) => [`${Number(value)} properties`, "Count"]}
              />
              <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={48}>
                {report.byStatus.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ReportChartCard>

        <ReportChartCard
          title="Property Growth Over Time"
          subtitle="Cumulative registered PG properties"
          isEmpty={report.growthSeries.length === 0}
          heightClass="h-[220px]"
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={[...report.growthSeries]} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="propCumGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1d4ed8" stopOpacity={0.14} />
                  <stop offset="95%" stopColor="#1d4ed8" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#eef0f3" strokeDasharray="3 3" />
              <XAxis dataKey="label" tick={REPORT_AXIS_TICK_STYLE} axisLine={{ stroke: "#e5e7eb" }} tickLine={false} />
              <YAxis allowDecimals={false} tick={REPORT_AXIS_TICK_STYLE} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={REPORT_TOOLTIP_STYLE}
                formatter={(value) => [`${Number(value)} properties`, "Cumulative total"]}
              />
              <Area type="monotone" dataKey="cumulative" stroke="#1d4ed8" strokeWidth={2} fill="url(#propCumGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </ReportChartCard>
      </div>

      {/* Property-Level Report Table */}
      <SurfaceCard className="overflow-hidden bg-surface p-0 print-break-inside-avoid">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
          <div>
            <h3 className="text-sm font-semibold text-foreground">
              Property Performance Table
            </h3>
            <p className="text-xs text-muted-foreground">
              Occupancy % excludes inactive beds. Available beds include strictly{" "}
              <span className="font-medium text-foreground">available</span> status.
            </p>
          </div>
        </div>

        {sortedRows.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Building2}
              title="No matching properties"
              description="Try adjusting or resetting your customer or property filters."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-muted/60 text-xs font-medium text-muted-foreground">
                  <th className="px-5 py-3">
                    <button type="button" className="inline-flex items-center gap-1 hover:text-foreground" onClick={() => handleSort("name")}>
                      Property {renderSortIcon("name")}
                    </button>
                  </th>
                  <th className="px-3 py-3">
                    <button type="button" className="inline-flex items-center gap-1 hover:text-foreground" onClick={() => handleSort("customerName")}>
                      Customer {renderSortIcon("customerName")}
                    </button>
                  </th>
                  <th className="px-3 py-3">
                    <button type="button" className="inline-flex items-center gap-1 hover:text-foreground" onClick={() => handleSort("city")}>
                      City {renderSortIcon("city")}
                    </button>
                  </th>
                  <th className="px-3 py-3 text-right">
                    <button type="button" className="inline-flex items-center gap-1 hover:text-foreground" onClick={() => handleSort("floors")}>
                      Floors {renderSortIcon("floors")}
                    </button>
                  </th>
                  <th className="px-3 py-3 text-right">
                    <button type="button" className="inline-flex items-center gap-1 hover:text-foreground" onClick={() => handleSort("rooms")}>
                      Rooms {renderSortIcon("rooms")}
                    </button>
                  </th>
                  <th className="px-3 py-3 text-right">
                    <button type="button" className="inline-flex items-center gap-1 hover:text-foreground" onClick={() => handleSort("totalBeds")}>
                      Beds {renderSortIcon("totalBeds")}
                    </button>
                  </th>
                  <th className="px-3 py-3 text-right">
                    <button type="button" className="inline-flex items-center gap-1 hover:text-foreground" onClick={() => handleSort("occupiedBeds")}>
                      Occupied {renderSortIcon("occupiedBeds")}
                    </button>
                  </th>
                  <th className="px-3 py-3 text-right">
                    <button type="button" className="inline-flex items-center gap-1 hover:text-foreground" onClick={() => handleSort("availableBeds")}>
                      Available {renderSortIcon("availableBeds")}
                    </button>
                  </th>
                  <th className="px-3 py-3 text-right">
                    <button type="button" className="inline-flex items-center gap-1 hover:text-foreground" onClick={() => handleSort("occupancyRate")}>
                      Occ. % {renderSortIcon("occupancyRate")}
                    </button>
                  </th>
                  <th className="px-5 py-3">
                    <button type="button" className="inline-flex items-center gap-1 hover:text-foreground" onClick={() => handleSort("status")}>
                      Status {renderSortIcon("status")}
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {sortedRows.map((row) => (
                  <tr key={row.property.id} className="transition-colors hover:bg-surface-muted/40">
                    <td className="px-5 py-3">
                      <Link
                        href={`/properties/${row.property.id}`}
                        className="font-medium text-foreground hover:text-brand hover:underline"
                      >
                        {row.property.name}
                      </Link>
                      <p className="font-mono text-[11px] text-subtle-foreground">
                        {row.property.id}
                      </p>
                    </td>
                    <td className="px-3 py-3">
                      <Link
                        href={`/customers/${row.property.customerId}`}
                        className="text-foreground hover:text-brand hover:underline"
                      >
                        {row.customerName}
                      </Link>
                      <p className="text-xs text-muted-foreground">{row.customerBusiness}</p>
                    </td>
                    <td className="px-3 py-3 text-muted-foreground">{row.property.address.city}</td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums">{row.floorCount}</td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums">{row.roomCount}</td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums">{row.totalBeds}</td>
                    <td className="px-3 py-3 text-right font-mono text-brand tabular-nums">{row.occupiedBeds}</td>
                    <td className="px-3 py-3 text-right font-mono text-success tabular-nums">{row.availableBeds}</td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums">{row.occupancyRate}%</td>
                    <td className="px-5 py-3">
                      <StatusTag variant={PROPERTY_STATUS_VARIANTS[row.property.status]}>
                        {PROPERTY_STATUS_LABELS[row.property.status]}
                      </StatusTag>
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
