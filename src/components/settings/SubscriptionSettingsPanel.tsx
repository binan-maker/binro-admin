"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { REMINDER_DAYS_OPTIONS } from "@/constants";
import { Select } from "@/components/ui";
import {
  SUBSCRIPTION_BILLING_CYCLE_LABELS,
  SUBSCRIPTION_LIFECYCLE_LABELS,
  validateSettingsSection,
} from "@/lib";
import type {
  SettingsValidationErrors,
  SubscriptionBillingCycle,
  SubscriptionLifecycleStatus,
  SubscriptionSettings,
} from "@/types";
import { SettingsFormActions } from "./SettingsFormActions";
import { SettingsNotice } from "./SettingsNotice";
import { SettingsSectionHeader } from "./SettingsSectionHeader";
import { SettingsToggle } from "./SettingsToggle";

interface SubscriptionSettingsPanelProps {
  value: SubscriptionSettings;
  canEdit: boolean;
  onSave: (next: SubscriptionSettings) => { ok: boolean; error?: string };
  onRequestRestore: () => void;
  onDirtyChange: (dirty: boolean) => void;
}

const BILLING_CYCLE_OPTIONS = (
  Object.keys(SUBSCRIPTION_BILLING_CYCLE_LABELS) as SubscriptionBillingCycle[]
).map((key) => ({
  value: key,
  label: SUBSCRIPTION_BILLING_CYCLE_LABELS[key],
}));

const INITIAL_SUB_STATUS_OPTIONS: ReadonlyArray<{
  value: Extract<SubscriptionLifecycleStatus, "active" | "pending">;
  label: string;
}> = [
  { value: "pending", label: SUBSCRIPTION_LIFECYCLE_LABELS.pending },
  { value: "active", label: SUBSCRIPTION_LIFECYCLE_LABELS.active },
];

export function SubscriptionSettingsPanel({
  value,
  canEdit,
  onSave,
  onRequestRestore,
  onDirtyChange,
}: SubscriptionSettingsPanelProps) {
  const [draft, setDraft] = useState<SubscriptionSettings>(value);
  const [errors, setErrors] = useState<SettingsValidationErrors>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  const isDirty = JSON.stringify(draft) !== JSON.stringify(value);

  const updateField = <K extends keyof SubscriptionSettings>(
    key: K,
    fieldValue: SubscriptionSettings[K],
  ) => {
    const next = { ...draft, [key]: fieldValue };
    setDraft(next);
    setSaveError(null);
    setSaveSuccess(null);
    setErrors((prev) => {
      const copy = { ...prev };
      delete copy[String(key)];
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
    const validationErrors = validateSettingsSection("subscriptions", draft);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSaveError("Please fix the highlighted fields before saving.");
      setSaveSuccess(null);
      return;
    }

    const result = onSave(draft);
    if (!result.ok) {
      setSaveError(result.error ?? "Unable to save subscription settings.");
      setSaveSuccess(null);
      return;
    }
    setErrors({});
    setSaveError(null);
    setSaveSuccess("Subscription settings saved to browser storage.");
    onDirtyChange(false);
  };

  return (
    <div className="space-y-6">
      <SettingsSectionHeader
        title="Subscription Settings"
        description="Configure default billing cycle, initial lifecycle status, reminder preferences, and manual subscription adjustment options."
        canEdit={canEdit}
        onRestoreDefaults={onRequestRestore}
        action={
          <Link
            href="/subscriptions"
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-surface px-3 text-xs font-medium text-foreground transition-colors hover:bg-surface-muted"
          >
            <span>Open Subscriptions</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        }
      />

      <SettingsNotice tone="brand">
        Subscription plans and pricing remain managed in the{" "}
        <strong>Subscriptions</strong> module. No plan prices are defined
        here, and changing defaults never automatically activates, renews, or
        modifies existing subscriptions.
      </SettingsNotice>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select
          label="Default Billing Cycle"
          value={draft.defaultBillingCycle}
          onChange={(e) =>
            updateField(
              "defaultBillingCycle",
              e.target.value as SubscriptionBillingCycle,
            )
          }
          options={BILLING_CYCLE_OPTIONS}
          disabled={!canEdit}
        />
        <Select
          label="Default Status for Newly Assigned Subscriptions"
          value={draft.defaultSubscriptionStatus}
          onChange={(e) =>
            updateField(
              "defaultSubscriptionStatus",
              e.target.value as Extract<
                SubscriptionLifecycleStatus,
                "active" | "pending"
              >,
            )
          }
          options={INITIAL_SUB_STATUS_OPTIONS}
          disabled={!canEdit}
        />
        <Select
          label="Expiry Reminder Window"
          value={String(draft.expiryReminderDaysBefore)}
          onChange={(e) =>
            updateField("expiryReminderDaysBefore", Number(e.target.value))
          }
          options={REMINDER_DAYS_OPTIONS}
          disabled={!canEdit || !draft.expiryReminderEnabled}
          error={errors.expiryReminderDaysBefore}
          helperText="Preference only — automated delivery is not active yet."
        />
      </div>

      <div className="divide-y divide-border rounded-xl border border-border bg-surface px-4 py-1">
        <SettingsToggle
          label="Subscription expiry reminder preference"
          description="Flag subscriptions approaching expiration ahead of the selected reminder window."
          checked={draft.expiryReminderEnabled}
          onChange={(checked) => updateField("expiryReminderEnabled", checked)}
          disabled={!canEdit}
        />
        <SettingsToggle
          label="Upcoming renewal reminder preference"
          description="Track upcoming renewals for manual admin follow-up."
          checked={draft.renewalReminderEnabled}
          onChange={(checked) => updateField("renewalReminderEnabled", checked)}
          disabled={!canEdit}
        />
        <SettingsToggle
          label="Allow custom negotiated subscription pricing"
          description="Permit admins to record custom agreed pricing on individual customer subscriptions."
          checked={draft.allowCustomNegotiatedPricing}
          onChange={(checked) =>
            updateField("allowCustomNegotiatedPricing", checked)
          }
          disabled={!canEdit}
        />
        <SettingsToggle
          label="Allow manual subscription extensions"
          description="Permit authorized admins to extend renewal or validity dates manually."
          checked={draft.allowManualExtensions}
          onChange={(checked) => updateField("allowManualExtensions", checked)}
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
