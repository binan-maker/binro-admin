"use client";

import { useState } from "react";
import { Building } from "lucide-react";
import { COUNTRY_OPTIONS } from "@/constants";
import { Input, Select } from "@/components/ui";
import { validateSettingsSection } from "@/lib";
import type { BusinessInfoSettings, SettingsValidationErrors } from "@/types";
import { SettingsFormActions } from "./SettingsFormActions";
import { SettingsNotice } from "./SettingsNotice";
import { SettingsSectionHeader } from "./SettingsSectionHeader";

interface BusinessInfoPanelProps {
  value: BusinessInfoSettings;
  canEdit: boolean;
  onSave: (next: BusinessInfoSettings) => { ok: boolean; error?: string };
  onRequestRestore: () => void;
  onDirtyChange: (dirty: boolean) => void;
}

export function BusinessInfoPanel({
  value,
  canEdit,
  onSave,
  onRequestRestore,
  onDirtyChange,
}: BusinessInfoPanelProps) {
  const [draft, setDraft] = useState<BusinessInfoSettings>(value);
  const [errors, setErrors] = useState<SettingsValidationErrors>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  const isDirty = JSON.stringify(draft) !== JSON.stringify(value);

  const updateField = <K extends keyof BusinessInfoSettings>(
    key: K,
    fieldValue: BusinessInfoSettings[K],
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
    const validationErrors = validateSettingsSection("business", draft);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSaveError("Please fix the highlighted fields before saving.");
      setSaveSuccess(null);
      return;
    }

    const result = onSave({
      ...draft,
      businessName: draft.businessName.trim(),
      registeredBusinessName: draft.registeredBusinessName.trim(),
      businessEmail: draft.businessEmail.trim(),
      contactPhone: draft.contactPhone.trim(),
      website: draft.website.trim(),
      businessAddress: draft.businessAddress.trim(),
      city: draft.city.trim(),
      state: draft.state.trim(),
      pinCode: draft.pinCode.trim(),
      gstin: draft.gstin.trim().toUpperCase(),
      businessLogoLabel: draft.businessLogoLabel.trim().toUpperCase(),
    });
    if (!result.ok) {
      setSaveError(result.error ?? "Unable to save business information.");
      setSaveSuccess(null);
      return;
    }
    setErrors({});
    setSaveError(null);
    setSaveSuccess("Business information saved to browser storage.");
    onDirtyChange(false);
  };

  return (
    <div className="space-y-6">
      <SettingsSectionHeader
        title="Business Information"
        description="Configure BinRo's own organization details, contact channels, address, and optional GST registration."
        canEdit={canEdit}
        onRestoreDefaults={onRequestRestore}
      />

      <SettingsNotice tone="brand">
        These fields represent <strong>BinRo&apos;s business information</strong>,
        not individual PG customer accounts. Leave optional legal fields blank
        until finalized.
      </SettingsNotice>

      {/* Business Logo Placeholder */}
      <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface-muted/40 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-sm font-semibold text-foreground shadow-[var(--shadow-subtle)]">
            {draft.businessLogoLabel.trim() ? (
              <span>{draft.businessLogoLabel.trim().slice(0, 3).toUpperCase()}</span>
            ) : (
              <Building className="h-5 w-5 text-brand" aria-hidden="true" />
            )}
          </div>
          <div className="space-y-0.5">
            <p className="text-sm font-medium text-foreground">
              Business Logo Placeholder
            </p>
            <p className="text-xs text-muted-foreground">
              Placeholder mark for future invoices and correspondence. File upload is not connected in this stage.
            </p>
          </div>
        </div>
        <div className="w-full sm:w-36">
          <Input
            label="Logo Mark"
            value={draft.businessLogoLabel}
            onChange={(e) => updateField("businessLogoLabel", e.target.value)}
            placeholder="BR"
            maxLength={4}
            disabled={!canEdit}
            error={errors.businessLogoLabel}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Business Name"
          value={draft.businessName}
          onChange={(e) => updateField("businessName", e.target.value)}
          placeholder="BinRo"
          disabled={!canEdit}
          error={errors.businessName}
        />
        <Input
          label="Registered Business Name (Optional)"
          value={draft.registeredBusinessName}
          onChange={(e) => updateField("registeredBusinessName", e.target.value)}
          placeholder="Not configured yet"
          disabled={!canEdit}
          error={errors.registeredBusinessName}
        />
        <Input
          label="Business Email"
          type="email"
          value={draft.businessEmail}
          onChange={(e) => updateField("businessEmail", e.target.value)}
          placeholder="contact@example.com"
          disabled={!canEdit}
          error={errors.businessEmail}
        />
        <Input
          label="Contact Phone"
          type="tel"
          value={draft.contactPhone}
          onChange={(e) => updateField("contactPhone", e.target.value)}
          placeholder="+91 98765 43210"
          disabled={!canEdit}
          error={errors.contactPhone}
        />
        <Input
          label="Website"
          type="url"
          value={draft.website}
          onChange={(e) => updateField("website", e.target.value)}
          placeholder="https://example.com"
          disabled={!canEdit}
          error={errors.website}
        />
        <Input
          label="GSTIN (Optional)"
          value={draft.gstin}
          onChange={(e) => updateField("gstin", e.target.value.toUpperCase())}
          placeholder="Leave blank if not registered"
          maxLength={15}
          disabled={!canEdit}
          error={errors.gstin}
          helperText="15-character alphanumeric GST identification number."
        />
      </div>

      <div className="border-t border-border pt-5">
        <h3 className="mb-3 text-sm font-semibold text-foreground">
          Business Address
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Input
              label="Street Address"
              value={draft.businessAddress}
              onChange={(e) => updateField("businessAddress", e.target.value)}
              placeholder="Building, street, or area"
              disabled={!canEdit}
            />
          </div>
          <Input
            label="City"
            value={draft.city}
            onChange={(e) => updateField("city", e.target.value)}
            placeholder="e.g. Bengaluru"
            disabled={!canEdit}
          />
          <Input
            label="State"
            value={draft.state}
            onChange={(e) => updateField("state", e.target.value)}
            placeholder="e.g. Karnataka"
            disabled={!canEdit}
          />
          <Input
            label="PIN Code"
            value={draft.pinCode}
            onChange={(e) => updateField("pinCode", e.target.value)}
            placeholder="6-digit PIN code"
            maxLength={6}
            disabled={!canEdit}
            error={errors.pinCode}
          />
          <Select
            label="Country"
            value={draft.country}
            onChange={(e) => updateField("country", e.target.value)}
            options={COUNTRY_OPTIONS}
            disabled={!canEdit}
          />
        </div>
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
