"use client";

import { Building2 } from "lucide-react";
import { APP_CONFIG } from "@/constants";
import { useCustomers } from "@/components/customers";
import { StatusTag } from "@/components/ui";
import { formatDateTimeWithSettings } from "@/lib";
import { SettingsSectionHeader } from "./SettingsSectionHeader";

export function SystemInfoPanel() {
  const { settings } = useCustomers();
  const environmentLabel =
    process.env.NODE_ENV === "production" ? "Production" : "Development";

  const infoRows: ReadonlyArray<{
    label: string;
    value: React.ReactNode;
  }> = [
    {
      label: "Application Name",
      value: settings.general.applicationName,
    },
    {
      label: "Version",
      value: <span className="font-mono">{APP_CONFIG.version}</span>,
    },
    {
      label: "Environment",
      value: (
        <StatusTag
          variant={environmentLabel === "Production" ? "brand" : "neutral"}
        >
          {environmentLabel}
        </StatusTag>
      ),
    },
    {
      label: "Settings Updated",
      value: (
        <span className="font-mono tabular-nums">
          {formatDateTimeWithSettings(settings.updatedAt, settings.regional)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SettingsSectionHeader
        title="System Information"
        description="Application metadata and version."
      />

      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        <dl className="divide-y divide-border">
          {infoRows.map((row) => (
            <div
              key={row.label}
              className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
            >
              <dt className="text-xs font-medium text-muted-foreground">
                {row.label}
              </dt>
              <dd className="text-sm text-foreground sm:text-right">
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="rounded-xl border border-border bg-surface-muted/40 p-5">
        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand text-brand-foreground">
            <Building2 className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-foreground">
              {settings.general.applicationName}
            </h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {APP_CONFIG.description}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
