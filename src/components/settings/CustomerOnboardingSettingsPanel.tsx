"use client";

import { useState } from "react";
import { Select } from "@/components/ui";
import { ACCOUNT_STATUS_LABELS, PROPERTY_STATUS_OPTIONS } from "@/lib";
import type {
  CustomerAccountStatus,
  CustomerOnboardingSettings,
  PropertyStatus,
} from "@/types";
import { SettingsFormActions } from "./SettingsFormActions";
import { SettingsNotice } from "./SettingsNotice";
import { SettingsSectionHeader } from "./SettingsSectionHeader";
import { SettingsToggle } from "./SettingsToggle";

interface CustomerOnboardingSettingsPanelProps {
  value: CustomerOnboardingSettings;
  canEdit: boolean;
  onSave: (next: CustomerOnboardingSettings) => { ok: boolean; error?: string };
  onRequestRestore: () => void;
  onDirtyChange: (dirty: boolean) => void;
}

const CUSTOMER_STATUS_OPTIONS = (
  Object.keys(ACCOUNT_STATUS_LABELS) as CustomerAccountStatus[]
).map((key) => ({
  value: key,
  label: ACCOUNT_STATUS_LABELS[key],
}));

export function CustomerOnboardingSettingsPanel({
  value,
  canEdit,
  onSave,
  onRequestRestore,
  onDirtyChange,
}: CustomerOnboardingSettingsPanelProps) {
  const [draft, setDraft] = useState<CustomerOnboardingSettings>(value);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  const isDirty = JSON.stringify(draft) !== JSON.stringify(value);

  const updateField = <K extends keyof CustomerOnboardingSettings>(
    key: K,
    fieldValue: CustomerOnboardingSettings[K],
  ) => {
    const next = { ...draft, [key]: fieldValue };
    setDraft(next);
    setSaveError(null);
    setSaveSuccess(null);
    onDirtyChange(JSON.stringify(next) !== JSON.stringify(value));
  };

  const handleCancel = () => {
    setDraft(value);
    setSaveError(null);
    onDirtyChange(false);
  };

  const handleSave = () => {
    const result = onSave(draft);
    if (!result.ok) {
      setSaveError(
        result.error ?? "Unable to save customer & setup settings.",
      );
      setSaveSuccess(null);
      return;
    }
    setSaveError(null);
    setSaveSuccess("Customer & setup settings saved.");
    onDirtyChange(false);
  };

  return (
    <div className="space-y-6">
      <SettingsSectionHeader
        title="Customer & Setup Settings"
        description="Configure default statuses for customer accounts and properties."
        canEdit={canEdit}
        onRestoreDefaults={onRequestRestore}
      />

      <SettingsNotice>
        These preferences apply only as defaults. Saving changes does{" "}
        <strong>not</strong> modify existing customer or property records.
      </SettingsNotice>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select
          label="Default Customer Account Status"
          value={draft.defaultCustomerAccountStatus}
          onChange={(e) =>
            updateField(
              "defaultCustomerAccountStatus",
              e.target.value as CustomerAccountStatus,
            )
          }
          options={CUSTOMER_STATUS_OPTIONS}
          disabled={!canEdit}
          helperText="Default status for self-registered PG owner accounts."
        />
        <Select
          label="Default Property Status"
          value={draft.defaultPropertyStatus}
          onChange={(e) =>
            updateField(
              "defaultPropertyStatus",
              e.target.value as PropertyStatus,
            )
          }
          options={PROPERTY_STATUS_OPTIONS}
          disabled={!canEdit}
          helperText="Default status when a property is created."
        />
      </div>

      <div className="divide-y divide-border rounded-xl border border-border bg-surface px-4 py-1">
        <SettingsToggle
          label="Allow multiple properties per customer"
          description="One PG owner account can manage multiple linked properties."
          checked={draft.allowMultiplePropertiesPerCustomer}
          onChange={(checked) =>
            updateField("allowMultiplePropertiesPerCustomer", checked)
          }
          disabled={!canEdit}
        />
      </div>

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
