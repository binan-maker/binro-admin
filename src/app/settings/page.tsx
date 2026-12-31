import type { Metadata } from "next";
import { Suspense } from "react";
import { SettingsPageView } from "@/components/settings";
import { LoadingSpinner, PageContainer } from "@/components/ui";

export const metadata: Metadata = {
  title: "Settings & System Configuration",
  description:
    "Manage BinRo Admin general settings, business details, regional defaults, operational preferences, and demo exports.",
};

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <PageContainer className="flex min-h-[320px] items-center justify-center bg-background">
          <LoadingSpinner label="Loading settings..." />
        </PageContainer>
      }
    >
      <SettingsPageView />
    </Suspense>
  );
}
