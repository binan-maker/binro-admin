import type { Metadata } from "next";
import { OnboardingListView } from "@/components/onboarding";

export const metadata: Metadata = {
  title: "Customer Onboarding",
  description:
    "Manage customer setup, property configuration and tenant onboarding from one place.",
};

export default function OnboardingPage() {
  return <OnboardingListView />;
}
