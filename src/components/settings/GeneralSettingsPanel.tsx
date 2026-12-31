"use client";

import { useState } from "react";
import { Building2 } from "lucide-react";
import {
  DATE_FORMAT_OPTIONS,
  LANGUAGE_OPTIONS,
  TIME_FORMAT_OPTIONS,
  TIMEZONE_OPTIONS,
} from "@/constants";
import { Input, Select } from "@/components/ui";
import { validateSettingsSection } from "@/lib";
import type {
  DateFormatOption,
  GeneralSettings,
  RegionalSettings,
  SettingsValidationErrors,
  TimeFormatOption,
} from "@/types";
import { SettingsFormActions } from "./SettingsFormActions";
import { SettingsNotice } from "./SettingsNotice";
import { SettingsSectionHeader } from "./SettingsSectionHeader";

interface GeneralSettingsPanelProps {
  general: GeneralSettings;
  regional: RegionalSettings;
  canEdit: boolean;
  onSave: (
    nextGeneral: GeneralSettings,
    nextRegional: RegionalSettings,
  ) => { ok: boolean; error?: string };
  onRequestRestore: () => void;
  onDirtyChange: (dirty: boolean) => void;
}

export function GeneralSettingsPanel({
  general,
  regional,
  canEdit,
  onSave,
  onRequestRestore,
  onDirtyChange,
}: GeneralSettingsPanelProps) {
  const [draft, setDraft] = useState<GeneralSettings>(general);
  const [regionalDraft, setRegionalDraft] = useState<Pick<
    RegionalSettings,
    "timeZone" | "dateFormat" | "timeFormat"
  >>({
    timeZone: regional.timeZone,
    dateFormat: regional.dateFormat,
    timeFormat: regional.timeFormat,
  });
  const [errors, setErrors] = useState<SettingsValidationErrors>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  const isDirty =
    JSON.stringify(draft) !== JSON.stringify(general) ||
    regionalDraft.timeZone !== regional.timeZone ||
    regionalDraft.dateFormat !== regional.dateFormat ||
    regionalDraft.timeFormat !== regional.timeFormat;

  const updateDraft = <K extends keyof GeneralSettings>(
    key: K,
    value: GeneralSettings[K],
  ) => {
    const next = { ...draft, [key]: value };
    setDraft(next);
    setSaveError(null);
    setSaveSuccess(null);
    setErrors((prev) => {
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
    onDirtyChange(
      JSON.stringify(next) !== JSON.stringify(general) ||
        regionalDraft.timeZone !== regional.timeZone ||
        regionalDraft.dateFormat !== regional.dateFormat ||
        regionalDraft.timeFormat !== regional.timeFormat,
    );
  };

  const updateRegionalField = <
    K extends keyof Pick<RegionalSettings, "timeZone" | "dateFormat" | "timeFormat">,
  >(
    key: K,
    value: Pick<RegionalSettings, "timeZone" | "dateFormat" | "timeFormat">[K],
  ) => {
    const next = { ...regionalDraft, [key]: value };
    setRegionalDraft(next);
    setSaveError(null);
    setSaveSuccess(null);
    onDirtyChange(
      JSON.stringify(draft) !== JSON.stringify(general) ||
        next.timeZone !== regional.timeZone ||
        next.dateFormat !== regional.dateFormat ||
        next.timeFormat !== regional.timeFormat,
    );
  };

  const handleCancel = () => {
    setDraft(general);
    setRegionalDraft({
      timeZone: regional.timeZone,
      dateFormat: regional.dateFormat,
      timeFormat: regional.timeFormat,
    });
    setErrors({});
    setSaveError(null);
    onDirtyChange(false);
  };

  const handleSave = () => {
    const nextRegional: RegionalSettings = {
      ...regional,
      timeZone: regionalDraft.timeZone,
      dateFormat: regionalDraft.dateFormat,
      timeFormat: regionalDraft.timeFormat,
    };
    const generalErrors = validateSettingsSection("general", draft);
    const regionalErrors = validateSettingsSection("regional", nextRegional);
    const combined = { ...generalErrors, ...regionalErrors };

    if (Object.keys(combined).length > 0) {
      setErrors(combined);
      setSaveError("Please fix the highlighted fields before saving.");
      setSaveSuccess(null);
      return;
    }

    const result = onSave(
      {
        ...draft,
        applicationName: draft.applicationName.trim(),
        companyName: draft.companyName.trim(),
        logoPlaceholderLabel: draft.logoPlaceholderLabel.trim().toUpperCase(),
        supportEmail: draft.supportEmail.trim(),
        supportPhone: draft.supportPhone.trim(),
      },
      nextRegional,
    );
    if (!result.ok) {
      setSaveError(result.error ?? "Unable to save general settings.");
      setSaveSuccess(null);
      return;
    }
    setErrors({});
    setSaveError(null);
    setSaveSuccess("General settings saved to browser storage.");
    onDirtyChange(false);
  };

  return (
    <div className="space-y-6">
      <SettingsSectionHeader
        title="General Settings"
        description="Manage the application name, company identity, support contact placeholders, language, and default display formats."
        canEdit={canEdit}
        onRestoreDefaults={onRequestRestore}
      />

      {/* Logo Placeholder Preview */}
      <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface-muted/40 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand text-sm font-semibold text-brand-foreground shadow-[var(--shadow-subtle)]">
            {draft.logoPlaceholderLabel.trim() ? (
              <span>{draft.logoPlaceholderLabel.trim().slice(0, 3).toUpperCase()}</span>
            ) : (
              <Building2 className="h-5 w-5" aria-hidden="true" />
            )}
          </div>
          <div className="space-y-0.5">
            <p className="text-sm font-medium text-foreground">
              Application Logo Placeholder
            </p>
            <p className="text-xs text-muted-foreground">
              Image file upload will be wired once cloud storage is connected. Use a short monogram label for now.
            </p>
          </div>
        </div>

        <div className="w-full sm:w-36">
          <Input
            label="Monogram"
            value={draft.logoPlaceholderLabel}
            onChange={(e) => updateDraft("logoPlaceholderLabel", e.target.value)}
            placeholder="BR"
            maxLength={4}
            disabled={!canEdit}
            error={errors.logoPlaceholderLabel}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Application Name"
          value={draft.applicationName}
          onChange={(e) => updateDraft("applicationName", e.target.value)}
          placeholder="BinRo Admin"
          disabled={!canEdit}
          error={errors.applicationName}
          helperText="Displayed in the sidebar branding."
        />
        <Input
          label="Company Name"
          value={draft.companyName}
          onChange={(e) => updateDraft("companyName", e.target.value)}
          placeholder="BinRo"
          disabled={!canEdit}
          error={errors.companyName}
        />
        <Input
          label="Support Email"
          type="email"
          value={draft.supportEmail}
          onChange={(e) => updateDraft("supportEmail", e.target.value)}
          placeholder="support@example.com"
          disabled={!canEdit}
          error={errors.supportEmail}
          helperText="Optional contact placeholder."
        />
        <Input
          label="Support Phone Number"
          type="tel"
          value={draft.supportPhone}
          onChange={(e) => updateDraft("supportPhone", e.target.value)}
          placeholder="+91 98765 43210"
          disabled={!canEdit}
          error={errors.supportPhone}
          helperText="Optional contact placeholder."
        />
      </div>

      <div className="border-t border-border pt-5">
        <h3 className="mb-3 text-sm font-semibold text-foreground">
          Display Defaults
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            label="Default Language"
            value={draft.defaultLanguage}
            onChange={(e) => updateDraft("defaultLanguage", e.target.value)}
            options={LANGUAGE_OPTIONS}
            disabled={!canEdit}
          />
          <Select
            label="Default Time Zone"
            value={regionalDraft.timeZone}
            onChange={(e) => updateRegionalField("timeZone", e.target.value)}
            options={TIMEZONE_OPTIONS}
            disabled={!canEdit}
            helperText="Synced with Regional Settings."
          />
          <Select
            label="Date Format"
            value={regionalDraft.dateFormat}
            onChange={(e) =>
              updateRegionalField(
                "dateFormat",
                e.target.value as DateFormatOption,
              )
            }
            options={DATE_FORMAT_OPTIONS}
            disabled={!canEdit}
            helperText="Synced with Regional Settings."
          />
          <Select
            label="Time Format"
            value={regionalDraft.timeFormat}
            onChange={(e) =>
              updateRegionalField(
                "timeFormat",
                e.target.value as TimeFormatOption,
              )
            }
            options={TIME_FORMAT_OPTIONS}
            disabled={!canEdit}
            helperText="Synced with Regional Settings."
          />
        </div>
      </div>

      <SettingsNotice>
        Country ({regional.country}) and Currency ({regional.currency}{" "}
        {regional.currencySymbol}) defaults can be reviewed in Regional
        Settings.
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
