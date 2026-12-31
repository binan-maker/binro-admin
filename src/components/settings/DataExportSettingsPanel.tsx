"use client";

import { useMemo } from "react";
import { Download, FileSpreadsheet } from "lucide-react";
import { EXPORT_DATASET_META } from "@/constants";
import { useCustomers } from "@/components/customers";
import { Button, StatusTag } from "@/components/ui";
import {
  buildSettingsExportRows,
  downloadCsvFile,
  formatDateTimeWithSettings,
  getNowTimestamp,
} from "@/lib";
import type { ExportDatasetType } from "@/types";
import { SettingsNotice } from "./SettingsNotice";
import { SettingsSectionHeader } from "./SettingsSectionHeader";

export function DataExportSettingsPanel() {
  const {
    customers,
    propertyRecords,
    floors,
    rooms,
    beds,
    tenants,
    subscriptions,
    paymentRecords,
    activityLogs,
    settings,
    activeAdmin,
    exportHistory,
    recordExportHistory,
    notify,
  } = useCustomers();

  const rowCounts = useMemo<Record<ExportDatasetType, number>>(
    () => ({
      customers: customers.length,
      properties: propertyRecords.length,
      tenants: tenants.length,
      subscriptions: subscriptions.length,
      payments: paymentRecords.length,
      activity_logs: activityLogs.length,
    }),
    [
      activityLogs.length,
      customers.length,
      paymentRecords.length,
      propertyRecords.length,
      subscriptions.length,
      tenants.length,
    ],
  );

  const runExport = (datasetType: ExportDatasetType) => {
    const meta = EXPORT_DATASET_META.find((m) => m.type === datasetType);
    if (!meta) return;

    try {
      const rows = buildSettingsExportRows(datasetType, {
        customers,
        properties: propertyRecords,
        floors,
        rooms,
        beds,
        tenants,
        subscriptions,
        payments: paymentRecords,
        activityLogs,
      });

      downloadCsvFile(meta.filename, rows);

      recordExportHistory({
        datasetType,
        label: meta.label,
        filename: meta.filename,
        rowCount: rows.length,
        status: "generated",
        exportedAt: getNowTimestamp(),
        exportedBy: activeAdmin.name,
      });

      notify(`Downloaded ${meta.filename} (${rows.length} rows).`);
    } catch {
      recordExportHistory({
        datasetType,
        label: meta.label,
        filename: meta.filename,
        rowCount: 0,
        status: "failed",
        exportedAt: getNowTimestamp(),
        exportedBy: activeAdmin.name,
      });
      notify(`Failed to export ${meta.label}.`);
    }
  };

  return (
    <div className="space-y-6">
      <SettingsSectionHeader
        title="Data & Export Settings"
        description="Download safe CSV snapshots of current in-memory demo datasets and review your recent export log."
      />

      <SettingsNotice>
        Exports contain demonstration records only and intentionally exclude
        unnecessary sensitive fields (tenant phone numbers are masked, and
        internal notes/proof files are omitted). Database backups, restore
        tools, and destructive reset actions are not available in this stage.
      </SettingsNotice>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {EXPORT_DATASET_META.map((item) => {
          const count = rowCounts[item.type];
          return (
            <div
              key={item.type}
              className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-surface p-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <FileSpreadsheet
                      className="h-4 w-4 shrink-0 text-brand"
                      aria-hidden="true"
                    />
                    <h3 className="text-sm font-semibold text-foreground">
                      {item.label}
                    </h3>
                  </div>
                  <span className="shrink-0 font-mono text-xs text-subtle-foreground tabular-nums">
                    {count} rows
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
                <p className="text-[11px] text-subtle-foreground">
                  {item.note}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
                <span className="truncate font-mono text-[11px] text-subtle-foreground">
                  {item.filename}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => runExport(item.type)}
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Export CSV</span>
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Export History */}
      <div className="space-y-3 border-t border-border pt-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-foreground">
              Export History
            </h3>
            <p className="text-xs text-muted-foreground">
              Tracks CSV exports generated in this browser session and saved in
              local storage.
            </p>
          </div>
          <StatusTag variant="neutral">{exportHistory.length} records</StatusTag>
        </div>

        {exportHistory.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-surface-muted/40 px-4 py-8 text-center">
            <p className="text-sm font-medium text-foreground">
              No exports generated yet
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Choose any dataset above to generate and download a CSV export.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border bg-surface">
            <table className="w-full min-w-[600px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-muted/50 text-xs font-medium text-muted-foreground">
                  <th className="px-4 py-2.5">Export Type</th>
                  <th className="px-4 py-2.5">Export Date</th>
                  <th className="px-4 py-2.5">Rows</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {exportHistory.map((record) => (
                  <tr key={record.id} className="hover:bg-surface-muted/30">
                    <td className="px-4 py-3">
                      <p className="font-medium text-foreground">
                        {record.label}
                      </p>
                      <p className="font-mono text-[11px] text-subtle-foreground">
                        {record.filename}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground tabular-nums">
                      {formatDateTimeWithSettings(
                        record.exportedAt,
                        settings.regional,
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-foreground tabular-nums">
                      {record.rowCount}
                    </td>
                    <td className="px-4 py-3">
                      <StatusTag
                        variant={
                          record.status === "generated" ? "success" : "error"
                        }
                      >
                        {record.status === "generated" ? "Generated" : "Failed"}
                      </StatusTag>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {record.status === "generated" ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => runExport(record.datasetType)}
                        >
                          <Download
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          <span>Download</span>
                        </Button>
                      ) : (
                        <span className="text-xs text-subtle-foreground">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
