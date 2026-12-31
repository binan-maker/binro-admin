import { Suspense } from "react";
import type { Metadata } from "next";
import { SubscriptionDetailView } from "@/components/subscriptions";
import { PageContainer, Skeleton } from "@/components/ui";

export const metadata: Metadata = {
  title: "Subscription Details",
};

function SubscriptionDetailFallback() {
  return (
    <PageContainer className="space-y-6">
      <Skeleton className="h-8 w-56" />
      <Skeleton className="h-32 rounded-xl" />
      <Skeleton className="h-72 rounded-xl" />
    </PageContainer>
  );
}

export default function SubscriptionDetailPage() {
  return (
    <Suspense fallback={<SubscriptionDetailFallback />}>
      <SubscriptionDetailView />
    </Suspense>
  );
}
