"use client";

import { useState } from "react";
import {
  COUNTRY_OPTIONS,
  CURRENCY_OPTIONS,
  DATE_FORMAT_OPTIONS,
  NUMBER_FORMAT_OPTIONS,
  TIME_FORMAT_OPTIONS,
  TIMEZONE_OPTIONS,
} from "@/constants";
import { Input, Select } from "@/components/ui";
import {
  formatCurrencyWithSettings,
  formatDateTimeWithSettings,
  formatNumberWithSettings,
  validateSettingsSection,
} from "@/lib";
import type {
  DateFormatOption,
  NumberFormatOption,
  RegionalSettings,
  SettingsValidationErrors,
  TimeFormatOption,
} from "@/types";
import { SettingsFormActions } from "./SettingsFormActions";
import { SettingsNotice } from "./SettingsNotice";
import { SettingsSectionHeader } from "./SettingsSectionHeader";

interface RegionalSettingsPanelProps {
  value: RegionalSettings;
  canEdit: boolean;
  onSave: (next: RegionalSettings) => { ok: boolean; error?: string };
  onRequestRestore: () => void;
  onDirtyChange: (dirty: boolean) => void;
}

export function RegionalSettingsPanel({
  value,
  canEdit,
  onSave,
  onRequestRestore,
  onDirtyChange,
}: RegionalSettingsPanelProps) {
  const [draft, setDraft] = useState<RegionalSettings>(value);
  const [errors, setErrors] = useState<SettingsValidationErrors>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  const isDirty = JSON.stringify(draft) !== JSON.stringify(value);

  const updateField = <K extends keyof RegionalSettings>(
    key: K,
    fieldValue: RegionalSettings[K],
  ) => {
    const next = { ...draft, [key]: fieldValue };
    setDraft(next);
    setSaveError(null);
    setSaveSuccess(null);
    setErrors((prev) => {
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
    onDirtyChange(JSON.stringify(next) !== JSON.stringify(value));
  };

  const handleCancel = () => {
    setDraft(value);
    setErrors({});
    setSaveError(null);
    onDirtyChange(false);
  };

  const handleSave = () => {
    const validationErrors = validateSettingsSection("regional", draft);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSaveError("Please fix the highlighted fields before saving.");
      setSaveSuccess(null);
      return;
    }

    const result = onSave({
      ...draft,
      currencySymbol: draft.currencySymbol.trim() || "₹",
    });
    if (!result.ok) {
      setSaveError(result.error ?? "Unable to save regional settings.");
      setSaveSuccess(null);
      return;
    }
    setErrors({});
    setSaveError(null);
    setSaveSuccess("Regional settings saved to browser storage.");
    onDirtyChange(false);
  };

  return (
    <div className="space-y-6">
      <SettingsSectionHeader
        title="Regional Settings"
        description="Control country, currency display, time zone, and date, time, and number formatting defaults."
        canEdit={canEdit}
        onRestoreDefaults={onRequestRestore}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select
          label="Country"
          value={draft.country}
          onChange={(e) => updateField("country", e.target.value)}
          options={COUNTRY_OPTIONS}
          disabled={!canEdit}
          error={errors.country}
        />
        <Select
          label="Currency"
          value={draft.currency}
          onChange={(e) => updateField("currency", e.target.value)}
          options={CURRENCY_OPTIONS}
          disabled={!canEdit}
          error={errors.currency}
          helperText="Single-currency INR implementation."
        />
        <Input
          label="Currency Symbol"
          value={draft.currencySymbol}
          onChange={(e) => updateField("currencySymbol", e.target.value)}
          placeholder="₹"
          maxLength={4}
          disabled={!canEdit}
          error={errors.currencySymbol}
        />
        <Select
          label="Time Zone"
          value={draft.timeZone}
          onChange={(e) => updateField("timeZone", e.target.value)}
          options={TIMEZONE_OPTIONS}
          disabled={!canEdit}
          error={errors.timeZone}
        />
        <Select
          label="Date Format"
          value={draft.dateFormat}
          onChange={(e) =>
            updateField("dateFormat", e.target.value as DateFormatOption)
          }
          options={DATE_FORMAT_OPTIONS}
          disabled={!canEdit}
        />
        <Select
          label="Time Format"
          value={draft.timeFormat}
          onChange={(e) =>
            updateField("timeFormat", e.target.value as TimeFormatOption)
          }
          options={TIME_FORMAT_OPTIONS}
          disabled={!canEdit}
        />
        <Select
          label="Number Format"
          value={draft.numberFormat}
          onChange={(e) =>
            updateField("numberFormat", e.target.value as NumberFormatOption)
          }
          options={NUMBER_FORMAT_OPTIONS}
          disabled={!canEdit}
        />
      </div>

      {/* Live Preview */}
      <div className="rounded-xl border border-border bg-surface-muted/40 p-4">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.06em] text-subtle-foreground">
          Live Format Preview
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-border bg-surface px-3.5 py-2.5">
            <p className="text-[11px] text-subtle-foreground">Date &amp; Time</p>
            <p className="mt-0.5 font-mono text-sm font-medium text-foreground">
              {formatDateTimeWithSettings("2026-12-31 14:30", draft)}
            </p>
          </div>
          <div className="rounded-lg border border-border bg-surface px-3.5 py-2.5">
            <p className="text-[11px] text-subtle-foreground">Currency Amount</p>
            <p className="mt-0.5 font-mono text-sm font-medium text-foreground tabular-nums">
              {formatCurrencyWithSettings(125000, draft)}
            </p>
          </div>
          <div className="rounded-lg border border-border bg-surface px-3.5 py-2.5">
            <p className="text-[11px] text-subtle-foreground">Number</p>
            <p className="mt-0.5 font-mono text-sm font-medium text-foreground tabular-nums">
              {formatNumberWithSettings(1250000, draft)}
            </p>
          </div>
        </div>
      </div>

      <SettingsNotice>
        BinRo Admin uses India and INR as its single operational currency. Multi-currency accounting and currency conversion are intentionally not enabled.
      </SettingsNotice>

      <SettingsFormActions
        isDirty={isDirty}
        canEdit={canEdit}
        errorMessage={saveError}
        successMessage={saveSuccess}
        onCancel={handleCancel}
        onSave={handleSave}
      />
    </div>
  );
}
