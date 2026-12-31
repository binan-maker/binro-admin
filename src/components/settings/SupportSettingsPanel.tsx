"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  ALL_TICKET_CATEGORIES,
  SUPPORT_ASSIGNMENT_PREFERENCE_OPTIONS,
} from "@/constants";
import { Select, StatusTag } from "@/components/ui";
import {
  TICKET_CATEGORY_LABELS,
  TICKET_PRIORITY_OPTIONS,
  TICKET_STATUS_LABELS,
  cn,
  validateSettingsSection,
} from "@/lib";
import type {
  SettingsValidationErrors,
  SupportAssignmentPreference,
  SupportSettings,
  TicketCategory,
  TicketPriority,
  TicketStatus,
} from "@/types";
import { SettingsFormActions } from "./SettingsFormActions";
import { SettingsNotice } from "./SettingsNotice";
import { SettingsSectionHeader } from "./SettingsSectionHeader";
import { SettingsToggle } from "./SettingsToggle";

interface SupportSettingsPanelProps {
  value: SupportSettings;
  canEdit: boolean;
  onSave: (next: SupportSettings) => { ok: boolean; error?: string };
  onRequestRestore: () => void;
  onDirtyChange: (dirty: boolean) => void;
}

const INITIAL_TICKET_STATUS_OPTIONS: ReadonlyArray<{
  value: Extract<TicketStatus, "open" | "in_progress" | "waiting_for_customer">;
  label: string;
}> = [
  { value: "open", label: TICKET_STATUS_LABELS.open },
  { value: "in_progress", label: TICKET_STATUS_LABELS.in_progress },
  {
    value: "waiting_for_customer",
    label: TICKET_STATUS_LABELS.waiting_for_customer,
  },
];

export function SupportSettingsPanel({
  value,
  canEdit,
  onSave,
  onRequestRestore,
  onDirtyChange,
}: SupportSettingsPanelProps) {
  const [draft, setDraft] = useState<SupportSettings>(value);
  const [errors, setErrors] = useState<SettingsValidationErrors>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  const isDirty = JSON.stringify(draft) !== JSON.stringify(value);

  const syncDirty = (next: SupportSettings) => {
    setDraft(next);
    setSaveError(null);
    setSaveSuccess(null);
    onDirtyChange(JSON.stringify(next) !== JSON.stringify(value));
  };

  const toggleCategory = (category: TicketCategory) => {
    const exists = draft.availableCategories.includes(category);
    const nextCategories = exists
      ? draft.availableCategories.filter((c) => c !== category)
      : [...draft.availableCategories, category];
    setErrors((prev) => {
      const copy = { ...prev };
      delete copy.availableCategories;
      return copy;
    });
    syncDirty({ ...draft, availableCategories: nextCategories });
  };

  const handleCancel = () => {
    setDraft(value);
    setErrors({});
    setSaveError(null);
    onDirtyChange(false);
  };

  const handleSave = () => {
    const validationErrors = validateSettingsSection("support", draft);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSaveError("Enable at least one support ticket category.");
      setSaveSuccess(null);
      return;
    }

    const result = onSave(draft);
    if (!result.ok) {
      setSaveError(result.error ?? "Unable to save support settings.");
      setSaveSuccess(null);
      return;
    }
    setErrors({});
    setSaveError(null);
    setSaveSuccess("Support settings saved to browser storage.");
    onDirtyChange(false);
  };

  return (
    <div className="space-y-6">
      <SettingsSectionHeader
        title="Support Settings"
        description="Configure default ticket triage preferences, available support categories, reassignment, and resolution rules."
        canEdit={canEdit}
        onRestoreDefaults={onRequestRestore}
        action={
          <Link
            href="/support"
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-surface px-3 text-xs font-medium text-foreground transition-colors hover:bg-surface-muted"
          >
            <span>Open Support Tickets</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        }
      />

      <SettingsNotice>
        Applies to support ticket categories and status
        workflow. No external email, WhatsApp, or chat integrations are wired.
      </SettingsNotice>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select
          label="Default Ticket Priority"
          value={draft.defaultPriority}
          onChange={(e) =>
            syncDirty({
              ...draft,
              defaultPriority: e.target.value as TicketPriority,
            })
          }
          options={TICKET_PRIORITY_OPTIONS}
          disabled={!canEdit}
        />
        <Select
          label="Default Ticket Status"
          value={draft.defaultStatus}
          onChange={(e) =>
            syncDirty({
              ...draft,
              defaultStatus: e.target.value as Extract<
                TicketStatus,
                "open" | "in_progress" | "waiting_for_customer"
              >,
            })
          }
          options={INITIAL_TICKET_STATUS_OPTIONS}
          disabled={!canEdit}
        />
        <div className="sm:col-span-2">
          <Select
            label="Default Support Assignment Preference"
            value={draft.defaultAssignmentPreference}
            onChange={(e) =>
              syncDirty({
                ...draft,
                defaultAssignmentPreference: e.target
                  .value as SupportAssignmentPreference,
              })
            }
            options={SUPPORT_ASSIGNMENT_PREFERENCE_OPTIONS}
            disabled={!canEdit}
          />
        </div>
      </div>

      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-foreground">
              Available Support Categories
            </h3>
            <p className="text-xs text-muted-foreground">
              Select which ticket categories are active in triage
              forms.
            </p>
          </div>
          <StatusTag variant="neutral">
            {draft.availableCategories.length}/{ALL_TICKET_CATEGORIES.length}{" "}
            active
          </StatusTag>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {ALL_TICKET_CATEGORIES.map((category) => {
            const active = draft.availableCategories.includes(category);
            return (
              <label
                key={category}
                className={cn(
                  "flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2 text-sm transition-colors",
                  active
                    ? "border-brand-border bg-brand-subtle text-foreground"
                    : "border-border bg-surface text-muted-foreground hover:bg-surface-muted/50",
                  !canEdit ? "cursor-not-allowed opacity-75" : "cursor-pointer",
                )}
              >
                <span className="truncate font-medium">
                  {TICKET_CATEGORY_LABELS[category]}
                </span>
                <input
                  type="checkbox"
                  checked={active}
                  disabled={!canEdit}
                  onChange={() => toggleCategory(category)}
                  className="h-4 w-4 shrink-0 rounded border-border-strong text-brand focus:ring-brand/30"
                />
              </label>
            );
          })}
        </div>
        {errors.availableCategories ? (
          <p className="text-xs text-error" role="alert">
            {errors.availableCategories}
          </p>
        ) : null}
      </div>

      <div className="divide-y divide-border rounded-xl border border-border bg-surface px-4 py-1">
        <SettingsToggle
          label="Allow ticket reassignment"
          description="Allow admins with support:assign permission to reassign tickets between team members."
          checked={draft.allowTicketReassignment}
          onChange={(checked) =>
            syncDirty({ ...draft, allowTicketReassignment: checked })
          }
          disabled={!canEdit}
        />
        <SettingsToggle
          label="Require resolution note before resolving a ticket"
          description="Encourage clear audit trails by requiring a brief note when moving a ticket to Resolved."
          checked={draft.requireResolutionNote}
          onChange={(checked) =>
            syncDirty({ ...draft, requireResolutionNote: checked })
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
