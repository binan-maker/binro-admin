import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingSpinner, PageContainer } from "@/components/ui";
import { OnboardingWorkspaceClient } from "./OnboardingWorkspaceClient";

export const metadata: Metadata = {
  title: "Onboarding Workspace",
  description: "Continue step-by-step customer, property, room/bed, and tenant setup.",
};

export default function OnboardingWorkspacePage() {
  return (
    <Suspense
      fallback={
        <PageContainer className="flex min-h-[240px] items-center justify-center">
          <LoadingSpinner label="Loading onboarding workspace..." />
        </PageContainer>
      }
    >
      <OnboardingWorkspaceClient />
    </Suspense>
  );
}
