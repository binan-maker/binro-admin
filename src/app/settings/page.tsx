import type { Metadata } from "next";
import { ModulePlaceholderPage } from "@/components/shared";

export const metadata: Metadata = {
  title: "Settings",
};

export default function SettingsPage() {
  return (
    <ModulePlaceholderPage
      id="settings"
      sectionTitle="Administration"
      title="Settings"
      description="Manage platform configuration, preferences, and integrations."
      plannedCapabilities={[
        "Organization profile & branding",
        "Notification preferences",
        "Billing & tax defaults",
        "Shared Supabase integration settings",
        "API & webhook controls",
        "Environment safety indicators",
      ]}
    />
  );
}
