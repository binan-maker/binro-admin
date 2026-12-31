"use client";

import { useState } from "react";
import { StatusTag } from "@/components/ui";
import type { NotificationPreferences } from "@/types";
import { SettingsFormActions } from "./SettingsFormActions";
import { SettingsNotice } from "./SettingsNotice";
import { SettingsSectionHeader } from "./SettingsSectionHeader";
import { SettingsToggle } from "./SettingsToggle";

interface NotificationSettingsPanelProps {
  value: NotificationPreferences;
  canEdit: boolean;
  onSave: (next: NotificationPreferences) => { ok: boolean; error?: string };
  onRequestRestore: () => void;
  onDirtyChange: (dirty: boolean) => void;
}

const NOTIFICATION_ITEMS: ReadonlyArray<{
  key: keyof NotificationPreferences;
  label: string;
  description: string;
  category: string;
}> = [
  {
    key: "newCustomer",
    label: "New customer notifications",
    description: "Notify when a new PG owner customer account is created.",
    category: "Operations",
  },
  {
    key: "newOnboarding",
    label: "Incomplete setup notifications",
    description: "Notify when a customer needs property, room, bed, or tenant setup assistance.",
    category: "Operations",
  },
  {
    key: "pendingPayment",
    label: "Pending payment notifications",
    description: "Alert when a subscription payment awaits manual verification.",
    category: "Finance",
  },
  {
    key: "upcomingSubscriptionExpiry",
    label: "Upcoming subscription expiry reminders",
    description: "Remind admins ahead of upcoming subscription renewal or expiry dates.",
    category: "Finance",
  },
  {
    key: "newSupportTicket",
    label: "New support ticket notifications",
    description: "Notify when a customer support ticket is logged in the inbox.",
    category: "Support",
  },
  {
    key: "urgentSupportTicket",
    label: "Urgent support ticket notifications",
    description: "Highlight tickets marked with urgent priority for faster triage.",
    category: "Support",
  },
  {
    key: "adminAccountPermissionChanges",
    label: "Admin account and permission changes",
    description: "Alert when internal team roles, statuses, or permission matrices change.",
    category: "Security",
  },
];

export function NotificationSettingsPanel({
  value,
  canEdit,
  onSave,
  onRequestRestore,
  onDirtyChange,
}: NotificationSettingsPanelProps) {
  const [draft, setDraft] = useState<NotificationPreferences>(value);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  const isDirty = JSON.stringify(draft) !== JSON.stringify(value);

  const toggleKey = (key: keyof NotificationPreferences, checked: boolean) => {
    const next = { ...draft, [key]: checked };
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
      setSaveError(result.error ?? "Unable to save notification preferences.");
      setSaveSuccess(null);
      return;
    }
    setSaveError(null);
    setSaveSuccess("Notification preferences saved to browser storage.");
    onDirtyChange(false);
  };

  const enabledCount = Object.values(draft).filter(Boolean).length;

  return (
    <div className="space-y-6">
      <SettingsSectionHeader
        title="Notification Preferences"
        description="Choose which operational, finance, support, and security events should be flagged when delivery channels are enabled."
        canEdit={canEdit}
        onRestoreDefaults={onRequestRestore}
        action={
          <StatusTag variant="neutral">
            {enabledCount}/{NOTIFICATION_ITEMS.length} enabled
          </StatusTag>
        }
      />

      <SettingsNotice tone="warning">
        <strong>Configuration preferences only.</strong> Real email, WhatsApp,
        SMS, and push notification delivery are not connected in this stage. No
        messages are currently being sent.
      </SettingsNotice>

      <div className="divide-y divide-border rounded-xl border border-border bg-surface px-4 py-1">
        {NOTIFICATION_ITEMS.map((item) => (
          <SettingsToggle
            key={item.key}
            label={item.label}
            description={item.description}
            checked={draft[item.key]}
            onChange={(checked) => toggleKey(item.key, checked)}
            disabled={!canEdit}
            badge={
              <span className="rounded border border-border bg-surface-muted px-1.5 py-0.5 text-[10px] font-medium text-subtle-foreground">
                {item.category}
              </span>
            }
          />
        ))}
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
