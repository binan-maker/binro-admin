"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { REFUND_PREFERENCE_OPTIONS } from "@/constants";
import { Select } from "@/components/ui";
import {
  PAYMENT_METHOD_LABELS,
  cn,
  validateSettingsSection,
} from "@/lib";
import type {
  PaymentMethod,
  PaymentSettings,
  RefundRecordingPreference,
  SettingsValidationErrors,
} from "@/types";
import { SettingsFormActions } from "./SettingsFormActions";
import { SettingsNotice } from "./SettingsNotice";
import { SettingsSectionHeader } from "./SettingsSectionHeader";
import { SettingsToggle } from "./SettingsToggle";

interface PaymentSettingsPanelProps {
  value: PaymentSettings;
  canEdit: boolean;
  onSave: (next: PaymentSettings) => { ok: boolean; error?: string };
  onRequestRestore: () => void;
  onDirtyChange: (dirty: boolean) => void;
}

const ALL_PAYMENT_METHODS: readonly PaymentMethod[] = [
  "upi",
  "bank_transfer",
  "cash",
  "other",
] as const;

export function PaymentSettingsPanel({
  value,
  canEdit,
  onSave,
  onRequestRestore,
  onDirtyChange,
}: PaymentSettingsPanelProps) {
  const [draft, setDraft] = useState<PaymentSettings>(value);
  const [errors, setErrors] = useState<SettingsValidationErrors>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  const isDirty = JSON.stringify(draft) !== JSON.stringify(value);

  const syncDirty = (next: PaymentSettings) => {
    setDraft(next);
    setSaveError(null);
    setSaveSuccess(null);
    onDirtyChange(JSON.stringify(next) !== JSON.stringify(value));
  };

  const toggleMethod = (method: PaymentMethod) => {
    const exists = draft.acceptedMethods.includes(method);
    const nextMethods = exists
      ? draft.acceptedMethods.filter((m) => m !== method)
      : [...draft.acceptedMethods, method];

    const nextDefault = nextMethods.includes(draft.defaultMethod)
      ? draft.defaultMethod
      : (nextMethods[0] ?? draft.defaultMethod);

    setErrors((prev) => {
      const copy = { ...prev };
      delete copy.acceptedMethods;
      delete copy.defaultMethod;
      return copy;
    });
    syncDirty({
      ...draft,
      acceptedMethods: nextMethods,
      defaultMethod: nextDefault,
    });
  };

  const handleCancel = () => {
    setDraft(value);
    setErrors({});
    setSaveError(null);
    onDirtyChange(false);
  };

  const handleSave = () => {
    const validationErrors = validateSettingsSection("payments", draft);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSaveError("Please fix the highlighted payment configuration rules.");
      setSaveSuccess(null);
      return;
    }

    const result = onSave(draft);
    if (!result.ok) {
      setSaveError(result.error ?? "Unable to save payment settings.");
      setSaveSuccess(null);
      return;
    }
    setErrors({});
    setSaveError(null);
    setSaveSuccess("Payment settings saved to browser storage.");
    onDirtyChange(false);
  };

  const defaultMethodOptions = draft.acceptedMethods.map((method) => ({
    value: method,
    label: PAYMENT_METHOD_LABELS[method],
  }));

  return (
    <div className="space-y-6">
      <SettingsSectionHeader
        title="Payment Settings"
        description="Configure accepted manual payment methods, UPI verification rules, revenue counting preferences, and refund policy flags."
        canEdit={canEdit}
        onRestoreDefaults={onRequestRestore}
        action={
          <Link
            href="/payments"
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-surface px-3 text-xs font-medium text-foreground transition-colors hover:bg-surface-muted"
          >
            <span>Open Payments</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        }
      />

      <SettingsNotice tone="warning">
        <strong>Manual ledger configuration only.</strong> Payment verification
        and subscription activation stay strictly separate. No payment gateway,
        banking password, or UPI PIN is stored in BinRo Admin, and historical
        payment records are never altered by these settings.
      </SettingsNotice>

      <div className="space-y-2.5">
        <div>
          <h3 className="text-sm font-semibold text-foreground">
            Accepted Payment Methods
          </h3>
          <p className="text-xs text-muted-foreground">
            Select which manual BinRo subscription payment methods can be
            recorded.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {ALL_PAYMENT_METHODS.map((method) => {
            const active = draft.acceptedMethods.includes(method);
            return (
              <label
                key={method}
                className={cn(
                  "flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-sm transition-colors",
                  active
                    ? "border-brand-border bg-brand-subtle text-foreground"
                    : "border-border bg-surface text-muted-foreground hover:bg-surface-muted/50",
                  !canEdit ? "cursor-not-allowed opacity-75" : "cursor-pointer",
                )}
              >
                <span className="font-medium">
                  {PAYMENT_METHOD_LABELS[method]}
                </span>
                <input
                  type="checkbox"
                  checked={active}
                  disabled={!canEdit}
                  onChange={() => toggleMethod(method)}
                  className="h-4 w-4 rounded border-border-strong text-brand focus:ring-brand/30"
                />
              </label>
            );
          })}
        </div>
        {errors.acceptedMethods ? (
          <p className="text-xs text-error" role="alert">
            {errors.acceptedMethods}
          </p>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select
          label="Default Payment Method"
          value={draft.defaultMethod}
          onChange={(e) =>
            syncDirty({
              ...draft,
              defaultMethod: e.target.value as PaymentMethod,
            })
          }
          options={
            defaultMethodOptions.length > 0
              ? defaultMethodOptions
              : [{ value: draft.defaultMethod, label: PAYMENT_METHOD_LABELS[draft.defaultMethod] }]
          }
          disabled={!canEdit || draft.acceptedMethods.length === 0}
          error={errors.defaultMethod}
        />
        <Select
          label="Refund Recording Preference"
          value={draft.refundRecordingPreference}
          onChange={(e) =>
            syncDirty({
              ...draft,
              refundRecordingPreference: e.target
                .value as RefundRecordingPreference,
            })
          }
          options={REFUND_PREFERENCE_OPTIONS}
          disabled={!canEdit}
        />
      </div>

      <div className="divide-y divide-border rounded-xl border border-border bg-surface px-4 py-1">
        <SettingsToggle
          label="Manual UPI verification workflow"
          description="Keep newly recorded UPI payments in Pending Verification until reviewed by an authorized admin."
          checked={draft.manualUpiVerificationEnabled}
          onChange={(checked) =>
            syncDirty({ ...draft, manualUpiVerificationEnabled: checked })
          }
          disabled={!canEdit}
        />
        <SettingsToggle
          label="Require transaction reference for UPI payments"
          description="Require a UTR or transaction ID when recording manual UPI subscription payments."
          checked={draft.requireTransactionRefForUpi}
          onChange={(checked) =>
            syncDirty({ ...draft, requireTransactionRefForUpi: checked })
          }
          disabled={!canEdit}
        />
        <SettingsToggle
          label="Require verification before counting payment as received revenue"
          description="Pending, rejected, and failed payments remain excluded from net revenue."
          checked={draft.requireVerificationBeforeRevenue}
          onChange={(checked) =>
            syncDirty({ ...draft, requireVerificationBeforeRevenue: checked })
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
