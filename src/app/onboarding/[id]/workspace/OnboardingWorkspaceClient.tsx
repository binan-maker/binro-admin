"use client";

import { useParams } from "next/navigation";
import { OnboardingWorkflowView } from "@/components/onboarding";

export function OnboardingWorkspaceClient() {
  const params = useParams<{ id: string }>();
  const onboardingId = decodeURIComponent(params.id ?? "");
  return <OnboardingWorkflowView existingOnboardingId={onboardingId} />;
}
