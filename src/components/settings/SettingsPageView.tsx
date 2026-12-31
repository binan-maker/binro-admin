"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Bell,
  Building2,
  CreditCard,
  Database,
  Globe,
  Info,
  LifeBuoy,
  Repeat,
  SlidersHorizontal,
  UserPlus,
  History,
} from "lucide-react";
import { SETTINGS_SECTIONS } from "@/constants";
import { useCustomers } from "@/components/customers";
import { AccessDeniedView } from "@/components/shared";
import {
  ConfirmDialog,
  PageContainer,
  SectionHeading,
  Select,
  SurfaceCard,
} from "@/components/ui";
import { cn, formatDateTimeWithSettings, getSettingsSectionMeta } from "@/lib";
import type { EditableSettingsSectionKey, SettingsSectionKey } from "@/types";
import { BusinessInfoPanel } from "./BusinessInfoPanel";
import { CustomerOnboardingSettingsPanel } from "./CustomerOnboardingSettingsPanel";
import { DataExportSettingsPanel } from "./DataExportSettingsPanel";
import { GeneralSettingsPanel } from "./GeneralSettingsPanel";
import { NotificationSettingsPanel } from "./NotificationSettingsPanel";
import { PaymentSettingsPanel } from "./PaymentSettingsPanel";
import { RegionalSettingsPanel } from "./RegionalSettingsPanel";
import { SettingsNotice } from "./SettingsNotice";
import { SubscriptionSettingsPanel } from "./SubscriptionSettingsPanel";
import { SupportSettingsPanel } from "./SupportSettingsPanel";
import { SystemInfoPanel } from "./SystemInfoPanel";

const SECTION_ICONS: Record<
  SettingsSectionKey,
  React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>
> = {
  general: SlidersHorizontal,
  business: Building2,
  regional: Globe,
  notifications: Bell,
  customer_onboarding: UserPlus,
  subscriptions: Repeat,
  payments: CreditCard,
  support: LifeBuoy,
  data_export: Database,
  system: Info,
};

const SECTION_GROUPS: ReadonlyArray<{
  key: "platform" | "operations" | "data_system";
  title: string;
}> = [
  { key: "platform", title: "Platform" },
  { key: "operations", title: "Operations" },
  { key: "data_system", title: "Data & System" },
];

function isValidSectionKey(value: string | null): value is SettingsSectionKey {
  return SETTINGS_SECTIONS.some((s) => s.key === value);
}

export function SettingsPageView() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const {
    settings,
    canDo,
    updateSettingsSection,
    resetSettingsSection,
  } = useCustomers();

  const rawSection = searchParams.get("section");
  const activeSection: SettingsSectionKey = isValidSectionKey(rawSection)
    ? rawSection
    : "general";

  const [isDirty, setIsDirty] = useState(false);
  const [pendingSection, setPendingSection] =
    useState<SettingsSectionKey | null>(null);
  const [restoreTarget, setRestoreTarget] =
    useState<EditableSettingsSectionKey | null>(null);
  const [resetRevision, setResetRevision] = useState(0);

  const canView = canDo("settings", "view");
  const canEdit = canDo("settings", "edit");

  if (!canView) {
    return <AccessDeniedView moduleKey="settings" />;
  }

  const navigateToSection = (nextSection: SettingsSectionKey) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("section", nextSection);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    setIsDirty(false);
  };

  const handleSelectSection = (nextSection: SettingsSectionKey) => {
    if (nextSection === activeSection) return;
    if (isDirty) {
      setPendingSection(nextSection);
      return;
    }
    navigateToSection(nextSection);
  };

  const handleConfirmRestore = () => {
    if (!restoreTarget) return;
    const result = resetSettingsSection(restoreTarget);
    if (result.ok) {
      setResetRevision((prev) => prev + 1);
      setIsDirty(false);
    }
    setRestoreTarget(null);
  };

  const restoreMeta = restoreTarget
    ? getSettingsSectionMeta(restoreTarget)
    : null;

  const panelKey = `${activeSection}-${resetRevision}`;

  return (
    <PageContainer className="space-y-6">
      <SectionHeading
        as="h1"
        title="Settings"
        action={
          canDo("activity-logs", "view") ? (
            <Link
              href="/activity-logs?module=settings"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-medium text-foreground transition-colors hover:bg-surface-muted"
            >
              <History className="h-3.5 w-3.5" aria-hidden="true" />
              <span>History</span>
            </Link>
          ) : null
        }
      />

      {!canEdit ? (
        <SettingsNotice tone="warning">
          Viewing settings in read-only mode.
        </SettingsNotice>
      ) : null}

      {/* Mobile / Tablet Section Selector */}
      <div className="lg:hidden">
        <Select
          label="Settings Section"
          aria-label="Choose settings section"
          value={activeSection}
          onChange={(e) =>
            handleSelectSection(e.target.value as SettingsSectionKey)
          }
          options={SETTINGS_SECTIONS.map((s) => ({
            value: s.key,
            label: s.label,
          }))}
        />
      </div>

      {/* Desktop 2-Column Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start">
        {/* Left Navigation Card */}
        <aside className="hidden lg:sticky lg:top-[calc(var(--topbar-height)+1.5rem)] lg:block">
          <SurfaceCard className="bg-surface p-3">
            <nav aria-label="Settings sections" className="space-y-4">
              {SECTION_GROUPS.map((group) => {
                const items = SETTINGS_SECTIONS.filter(
                  (s) => s.group === group.key,
                );
                return (
                  <div key={group.key} className="space-y-1">
                    <p className="px-2.5 pb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-subtle-foreground">
                      {group.title}
                    </p>
                    <ul className="space-y-0.5">
                      {items.map((item) => {
                        const Icon = SECTION_ICONS[item.key];
                        const isActive = item.key === activeSection;
                        return (
                          <li key={item.key}>
                            <button
                              type="button"
                              onClick={() => handleSelectSection(item.key)}
                              aria-current={isActive ? "page" : undefined}
                              className={cn(
                                "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30",
                                isActive
                                  ? "bg-brand-subtle text-brand"
                                  : "text-muted-foreground hover:bg-surface-muted hover:text-foreground",
                              )}
                            >
                              <Icon
                                className={cn(
                                  "h-4 w-4 shrink-0",
                                  isActive
                                    ? "text-brand"
                                    : "text-subtle-foreground",
                                )}
                                aria-hidden={true}
                              />
                              <span className="truncate">{item.shortLabel}</span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </nav>

            <div className="mt-4 border-t border-border px-2.5 pt-3 text-[11px] text-subtle-foreground">
              <p>Last saved</p>
              <p className="mt-0.5 font-mono text-muted-foreground tabular-nums">
                {formatDateTimeWithSettings(
                  settings.updatedAt,
                  settings.regional,
                )}
              </p>
            </div>
          </SurfaceCard>
        </aside>

        {/* Active Panel */}
        <SurfaceCard className="min-w-0 bg-surface p-5 sm:p-6">
          {activeSection === "general" ? (
            <GeneralSettingsPanel
              key={panelKey}
              general={settings.general}
              regional={settings.regional}
              canEdit={canEdit}
              onSave={(nextGeneral, nextRegional) => {
                const resGeneral = updateSettingsSection(
                  "general",
                  nextGeneral,
                );
                if (!resGeneral.ok) return resGeneral;
                const regionalChanged =
                  nextRegional.timeZone !== settings.regional.timeZone ||
                  nextRegional.dateFormat !== settings.regional.dateFormat ||
                  nextRegional.timeFormat !== settings.regional.timeFormat;
                if (regionalChanged) {
                  return updateSettingsSection("regional", nextRegional);
                }
                return resGeneral;
              }}
              onRequestRestore={() => setRestoreTarget("general")}
              onDirtyChange={setIsDirty}
            />
          ) : null}

          {activeSection === "business" ? (
            <BusinessInfoPanel
              key={panelKey}
              value={settings.business}
              canEdit={canEdit}
              onSave={(next) => updateSettingsSection("business", next)}
              onRequestRestore={() => setRestoreTarget("business")}
              onDirtyChange={setIsDirty}
            />
          ) : null}

          {activeSection === "regional" ? (
            <RegionalSettingsPanel
              key={panelKey}
              value={settings.regional}
              canEdit={canEdit}
              onSave={(next) => updateSettingsSection("regional", next)}
              onRequestRestore={() => setRestoreTarget("regional")}
              onDirtyChange={setIsDirty}
            />
          ) : null}

          {activeSection === "notifications" ? (
            <NotificationSettingsPanel
              key={panelKey}
              value={settings.notifications}
              canEdit={canEdit}
              onSave={(next) => updateSettingsSection("notifications", next)}
              onRequestRestore={() => setRestoreTarget("notifications")}
              onDirtyChange={setIsDirty}
            />
          ) : null}

          {activeSection === "customer_onboarding" ? (
            <CustomerOnboardingSettingsPanel
              key={panelKey}
              value={settings.customer_onboarding}
              canEdit={canEdit}
              onSave={(next) =>
                updateSettingsSection("customer_onboarding", next)
              }
              onRequestRestore={() => setRestoreTarget("customer_onboarding")}
              onDirtyChange={setIsDirty}
            />
          ) : null}

          {activeSection === "subscriptions" ? (
            <SubscriptionSettingsPanel
              key={panelKey}
              value={settings.subscriptions}
              canEdit={canEdit}
              onSave={(next) => updateSettingsSection("subscriptions", next)}
              onRequestRestore={() => setRestoreTarget("subscriptions")}
              onDirtyChange={setIsDirty}
            />
          ) : null}

          {activeSection === "payments" ? (
            <PaymentSettingsPanel
              key={panelKey}
              value={settings.payments}
              canEdit={canEdit}
              onSave={(next) => updateSettingsSection("payments", next)}
              onRequestRestore={() => setRestoreTarget("payments")}
              onDirtyChange={setIsDirty}
            />
          ) : null}

          {activeSection === "support" ? (
            <SupportSettingsPanel
              key={panelKey}
              value={settings.support}
              canEdit={canEdit}
              onSave={(next) => updateSettingsSection("support", next)}
              onRequestRestore={() => setRestoreTarget("support")}
              onDirtyChange={setIsDirty}
            />
          ) : null}

          {activeSection === "data_export" ? (
            <DataExportSettingsPanel />
          ) : null}

          {activeSection === "system" ? <SystemInfoPanel /> : null}
        </SurfaceCard>
      </div>

      {/* Unsaved changes dialog */}
      <ConfirmDialog
        open={Boolean(pendingSection)}
        title="Discard unsaved changes?"
        description="You have unsaved changes in the current settings section. Switching sections now will discard them."
        confirmLabel="Discard & Switch"
        cancelLabel="Stay Here"
        confirmVariant="danger"
        onConfirm={() => {
          if (pendingSection) {
            navigateToSection(pendingSection);
          }
          setPendingSection(null);
        }}
        onClose={() => setPendingSection(null)}
      />

      {/* Restore defaults confirmation */}
      <ConfirmDialog
        open={Boolean(restoreTarget)}
        title={`Restore ${restoreMeta?.label ?? "section"} to defaults?`}
        description="This will reset all values in this section back to BinRo Admin's initial defaults and record the change in Activity Logs. Other sections and existing business records will not be affected."
        confirmLabel="Restore Defaults"
        cancelLabel="Cancel"
        confirmVariant="danger"
        onConfirm={handleConfirmRestore}
        onClose={() => setRestoreTarget(null)}
      />
    </PageContainer>
  );
}
