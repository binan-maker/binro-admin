import type { Metadata } from "next";
import { Suspense } from "react";
import { OnboardingWorkflowView } from "@/components/onboarding";
import { LoadingSpinner, PageContainer } from "@/components/ui";

export const metadata: Metadata = {
  title: "New Customer Onboarding",
  description: "Start a guided 5-step onboarding workflow for a PG customer.",
};

export default function NewOnboardingPage() {
  return (
    <Suspense
      fallback={
        <PageContainer className="flex min-h-[240px] items-center justify-center">
          <LoadingSpinner label="Loading onboarding workflow..." />
        </PageContainer>
      }
    >
      <OnboardingWorkflowView />
    </Suspense>
  );
}
