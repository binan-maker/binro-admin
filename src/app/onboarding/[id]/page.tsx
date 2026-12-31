import type { Metadata } from "next";
import { Suspense } from "react";
import { OnboardingDetailView } from "@/components/onboarding";
import { LoadingSpinner, PageContainer } from "@/components/ui";

export const metadata: Metadata = {
  title: "Onboarding Details",
  description: "Track onboarding progress, checklist, internal notes, and final verification.",
};

export default function OnboardingDetailPage() {
  return (
    <Suspense
      fallback={
        <PageContainer className="flex min-h-[240px] items-center justify-center">
          <LoadingSpinner label="Loading onboarding details..." />
        </PageContainer>
      }
    >
      <OnboardingDetailView />
    </Suspense>
  );
}
